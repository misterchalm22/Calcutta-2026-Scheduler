import { connectAuthEmulator, getAuth, GoogleAuthProvider, signInWithPopup, signOut, type User } from 'firebase/auth';
import { collection, connectFirestoreEmulator, doc, getDoc, getFirestore, onSnapshot, query, runTransaction,
    serverTimestamp, updateDoc, where, type DocumentData, type DocumentSnapshot } from 'firebase/firestore';
import { initializeApp } from 'firebase/app';
import { changeResult, publicDraft } from './desk';
import type { Draft, Published, Result, Scoreboard, Team } from './desk';

const emu = import.meta.env.DEV && import.meta.env.VITE_CALCUTTA_EMULATORS === 'true';
const projectId = emu ? 'demo-calcutta-2027' : import.meta.env.VITE_CALCUTTA_2027_PROJECT_ID;
const configured = typeof projectId === 'string' && projectId !== '' && projectId !== 'calcutta-2026' &&
    (emu || Boolean(import.meta.env.VITE_CALCUTTA_2027_API_KEY && import.meta.env.VITE_CALCUTTA_2027_AUTH_DOMAIN));
const deskApp = configured ? initializeApp({
    apiKey: emu ? 'demo-calcutta-2027' : import.meta.env.VITE_CALCUTTA_2027_API_KEY,
    authDomain: emu ? 'demo-calcutta-2027.firebaseapp.com' : import.meta.env.VITE_CALCUTTA_2027_AUTH_DOMAIN,
    projectId,
    appId: emu ? 'demo-calcutta' : import.meta.env.VITE_CALCUTTA_2027_APP_ID,
}, 'calcutta-2027') : null;
const auth = deskApp ? getAuth(deskApp) : null;
const db = deskApp ? getFirestore(deskApp) : null;
if (emu && auth && db) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', {disableWarnings: true});
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

const requireDb = () => {
    if (!db) throw new Error('notConfigured');
    return db;
};
const draftRef = (id: string) => doc(requireDb(), 'calcuttaDrafts', id);
const publishedRef = (id: string) => doc(requireDb(), 'calcuttaPublished', id);
const scoresRef = (id: string) => doc(requireDb(), 'calcuttaScores', id);
const teamsRef = (id: string) => collection(draftRef(id), 'teams');
const teamRef = (id: string, seed: number) => doc(teamsRef(id), String(seed));
type Err = (e: unknown) => void;
const data = <T>(snapshot: DocumentSnapshot<DocumentData>) => snapshot.data() as T | undefined;

export const deskAuth = auth;
export const signIn = () => {
    if (!auth) throw new Error('notConfigured');
    return signInWithPopup(auth, new GoogleAuthProvider());
};
export const signOutDesk = () => auth && signOut(auth);
export const isConvenor = async (user: User) =>
    (await getDoc(doc(requireDb(), 'calcuttaConvenors', user.uid))).exists();
export const subscribeDraft = (id: string, read: (draft: Draft | undefined) => void, err: Err) =>
    onSnapshot(draftRef(id), s => read(data<Draft>(s)), err);
export const subscribePublished = (id: string, read: (value: Published | undefined) => void, err: Err) =>
    onSnapshot(publishedRef(id), s => read(data<Published>(s)), err);
export const subscribeScores = (id: string, read: (scores: Scoreboard | undefined) => void, err: Err) =>
    onSnapshot(scoresRef(id), s => read(data<Scoreboard>(s)), err);
export const subscribeTeams = (id: string, email: string | undefined, read: (teams: Team[]) => void, err: Err) =>
    onSnapshot(email ? query(teamsRef(id), where('skipEmail', '==', email.toLowerCase())) : teamsRef(id),
        s => read(s.docs.map(d => d.data() as Team).sort((a,b) => a.seed-b.seed)), err);
export async function updateDraft(id: string, proposed: Draft, creating: boolean) {
    await runTransaction(requireDb(), async tx => {
        const ref = draftRef(id);
        if (creating) {
            // Firestore rules deny overwriting an existing draft unless its revision advances.
            tx.set(ref, {...proposed, revision: 0});
            return;
        }
        if (data<Draft>(await tx.get(ref))?.revision !== proposed.revision) throw new Error('draftChanged');
        tx.set(ref, {...proposed, revision: proposed.revision + 1});
    });
}
export async function saveSeat(id: string, team: Team | null, seed: number) {
    await runTransaction(requireDb(), async tx => {
        const draft = data<Draft>(await tx.get(draftRef(id)));
        if (!draft) throw new Error('draftChanged');
        tx.update(draftRef(id), {revision: draft.revision + 1});
        if (team) tx.set(teamRef(id, seed), team);
        else tx.delete(teamRef(id, seed));
    });
}
export const saveOwnTeam = (id: string, team: Team) =>
    updateDoc(teamRef(id, team.seed), {name: team.name, players: team.players});

export async function publish(id: string, draft: Draft, teams: Team[], preview: Published) {
    await runTransaction(requireDb(), async tx => {
        const fresh = data<Draft>(await tx.get(draftRef(id)));
        const previous = data<Published>(await tx.get(publishedRef(id)));
        // Do not allow a stale preview or the regeneration of a scored tournament.
        if (!fresh || fresh.revision !== draft.revision || (previous?.version ?? 0) + 1 !== preview.version)
            throw new Error('draftChanged');
        if (previous) {
            const scores = data<Scoreboard>(await tx.get(scoresRef(id)));
            if (scores && Object.keys(scores.results).length) throw new Error('downstreamResult');
        }
        const freshTeams = await Promise.all(teams.map(t => tx.get(teamRef(id,t.seed))));
        const actual = freshTeams.map(t => data<Team>(t)).filter((team): team is Team => Boolean(team));
        if (actual.length !== teams.length) throw new Error('draftChanged');
        const next = publicDraft(fresh, actual, preview.version);
        const stable = (value: unknown): unknown => Array.isArray(value) ? value.map(stable) :
            value && typeof value === 'object' ? Object.fromEntries(Object.entries(value)
                .sort(([a],[b]) => a.localeCompare(b)).map(([k,v]) => [k, stable(v)])) : value;
        if (JSON.stringify(stable(next)) !== JSON.stringify(stable(preview))) throw new Error('draftChanged');
        tx.set(publishedRef(id), {...next, publishedAt: serverTimestamp()});
        tx.set(scoresRef(id), {version: next.version, results: {}});
    });
}

export async function officialScore(id: string, version: number, game: string, result: Result | null) {
    await runTransaction(requireDb(), async tx => {
        const published = data<Published>(await tx.get(publishedRef(id)));
        const scored = data<Scoreboard>(await tx.get(scoresRef(id)));
        if (!published || published.version !== version || scored?.version !== version) throw new Error('draftChanged');
        tx.set(scoresRef(id), {version, results: changeResult(published, scored.results, game, result)});
    });
}
