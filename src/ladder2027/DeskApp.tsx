import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { defaultDraws } from './schedule';
import type { Draw } from './schedule';
import { defaultIce, publicDraft, resolveGames, scheduleForTeam } from './desk';
import type { Draft, IceSettings, Published, ResolvedGame, Scoreboard, Team } from './desk';
import { deskAuth, isConvenor, officialScore, publish, saveOwnTeam, saveSeat, signIn, signOutDesk,
    subscribeDraft, subscribePublished, subscribeScores, subscribeTeams, updateDraft } from './deskStore';
import { buildTeamCalendar, calendarSlots, LEGACY_GAME_MINUTES, validCalendarDuration } from './calendar';
import './desk.css';

type Lang = 'en' | 'fr';
const langKey = 'calcutta-2027-language';
const readLanguage = (): Lang => {
    try { return window.localStorage.getItem(langKey) === 'fr' ? 'fr' : 'en'; }
    catch { return 'en'; }
};
const saveLanguage = (next: Lang) => {
    try { window.localStorage.setItem(langKey, next); } catch { /* Storage can be disabled. */ }
};
type Translate = (en: string, fr: string) => string;
const blankPlayers = (): Team['players'] => ['', '', '', ''];
const blankTeam = (): Team => ({seed: 1, skipName: '', skipEmail: '', name: '', players: blankPlayers()});
const slugOK = (s: string) => /^[a-z0-9][a-z0-9-]{2,47}$/.test(s);
const started = (id: string) => id.match(/^\/2027\/([a-z0-9-]+)\/?$/)?.[1] ?? '';
const path = (id: string) => '/2027/' + encodeURIComponent(id);
const dateOf = (date: string, offset: number) => new Date(Date.parse((date || '2027-01-25') + 'T00:00:00Z') + offset * 60_000);
const minuteOf = (n: number) => ((n % 1440) + 1440) % 1440;
const clock = (n: number) => String(Math.floor(minuteOf(n)/60)).padStart(2,'0') + ':' + String(minuteOf(n)%60).padStart(2,'0');
const drawDate = (date: string, time: number, lang: Lang) =>
    new Intl.DateTimeFormat(lang === 'en' ? 'en-CA' : 'fr-CA',
        {weekday:'short', day:'numeric', month:'short', hour:'numeric', minute:'2-digit', timeZone:'UTC'}).format(dateOf(date,time));
const labels = (t: Translate, e: unknown) => {
    const message = e instanceof Error ? e.message : 'unknown';
    const known: Record<string, string> = {
        notConfigured: t('This host has no 2027 backend configured.', 'Le service 2027 n’est pas configuré sur cet hébergeur.'),
        duplicateSkip: t('Each skip needs a different sign-in email.', 'Chaque capitaine doit utiliser une adresse distincte.'),
        draftChanged: t('The setup changed. Refresh the draft preview and try again.', 'La configuration a changé. Générez un nouvel aperçu.'),
        downstreamResult: t('Clear later official results before making that change.', 'Effacez les résultats officiels suivants avant cette modification.'),
        unconfirmedGame: t('Wait for both teams to be confirmed.', 'Attendez la confirmation des deux équipes.'),
        invalidScore: t('The winner’s score must be higher than the opponent’s.', 'Le pointage du gagnant doit dépasser celui de son adversaire.'),
        capacity: t('Not enough ice to guarantee three games per team.', 'Il manque de la glace pour garantir trois matchs par équipe.'),
        'format-capacity': t('These ladder formats need more ice than you selected.', 'Ces formats exigent plus de plages de glace.'),
        'no-tested-format-fits': t('No tested ladder fits these draw times and rest rules.', 'Aucun format testé ne respecte cet horaire et ces temps de repos.'),
        'search-limit': t('No ladder found before the search limit. Try opening more ice.', 'Aucun tableau trouvé avant la limite de recherche. Ouvrez plus de plages.'),
        'Missing or insufficient permissions.': t('You don’t have permission for this tournament or role.', 'Vous n’avez pas accès à ce tournoi ou à ce rôle.'),
        'Invalid ice configuration.': t('Check overlapping or duplicate draws and the rest interval.', 'Vérifiez les plages en double, les chevauchements et le temps de repos.'),
    };
    return known[message] ?? t('Could not complete this action. Check your connection and inputs, then retry.',
        'Action impossible. Vérifiez votre connexion et les champs, puis réessayez.');
};

export default function DeskApp() {
    const [lang, setLang] = useState<Lang>(readLanguage);
    const t: Translate = (en, fr) => lang === 'en' ? en : fr;
    const id = started(window.location.pathname);
    const [target, setTarget] = useState(id || 'calcutta-2027');
    const [user, setUser] = useState<User | null>(null);
    const [canConvene, setCanConvene] = useState(false);
    const [draft, setDraft] = useState<Draft>();
    const [teams, setTeams] = useState<Team[]>([]);
    const [pub, setPub] = useState<Published>();
    const [scores, setScores] = useState<Scoreboard>();
    const [publishedState, setPublishedState] = useState<'checking' | 'not-published' | 'unavailable'>('checking');
    const [view, setView] = useState<'public'|'organize'|'skip'>('public');
    const [err, setErr] = useState<unknown>();
    const [notice, setNotice] = useState('');
    const [busy, setBusy] = useState(false);
    const [adminRead, setAdminRead] = useState(false);
    const [memberRead, setMemberRead] = useState(false);

    useEffect(() => {document.documentElement.lang = lang;}, [lang]);
    useEffect(() => {
        if (!deskAuth) return;
        return onAuthStateChanged(deskAuth, next => {
            setUser(next); setCanConvene(false); setDraft(undefined); setTeams([]); setView('public');
        });
    }, []);
    useEffect(() => {
        if (!user?.emailVerified) return;
        let live = true;
        isConvenor(user).then(ok => {if (live) setCanConvene(ok);}).catch(e => {if (live) setErr(e);});
        return () => {live = false;};
    }, [user]);
    useEffect(() => {
        if (!deskAuth || !slugOK(id)) return;
        return subscribePublished(id, v => {setPub(v);setPublishedState('not-published');}, e => {setErr(e);setPublishedState('unavailable');});
    }, [id]);
    useEffect(() => {
        if (!pub) return;
        return subscribeScores(id, setScores, setErr);
    }, [id, Boolean(pub)]);
    useEffect(() => {
        setAdminRead(false); setMemberRead(false); setTeams([]); setDraft(undefined);
        if (!id || !user?.emailVerified || view === 'public') return;
        if (view === 'organize' && canConvene) {
            return subscribeDraft(id, d => {setDraft(d);setAdminRead(true);}, e => {setErr(e);setAdminRead(false);});
        }
        if (view === 'skip' && user.email) {
            return subscribeTeams(id, user.email, rows => {setTeams(rows);setMemberRead(true);}, setErr);
        }
    }, [id,user,view,canConvene]);
    useEffect(() => {
        if (view !== 'organize' || !draft || !adminRead) return;
        return subscribeTeams(id, undefined, setTeams, setErr);
    }, [id, view, Boolean(draft), adminRead]);

    const task = async (fn: () => unknown | Promise<unknown>, success?: string) => {
        setBusy(true);setErr(undefined);setNotice('');
        try {await fn(); if (success) setNotice(success);} catch (e) {setErr(e);}
        finally {setBusy(false);}
    };
    const toggleLanguage = () => {
        const next = lang === 'en' ? 'fr' : 'en';
        saveLanguage(next);
        setLang(next);
    };
    const route = (ev: FormEvent) => {
        ev.preventDefault();
        if (slugOK(target)) window.location.assign(path(target));
    };

    return <main className="cd">
        <header className="cd-top"><div><a href="/2027" className="cd-brand">CALCUTTA <b>2027</b></a>
            <p>{t('Three sheets. One live ladder.', 'Trois pistes. Un tableau en direct.')}</p></div>
            <div className="cd-actions"><button onClick={toggleLanguage} lang={lang === 'en' ? 'fr' : 'en'}>{lang === 'en' ? 'Français' : 'English'}</button>
                {deskAuth && (user ? <button onClick={() => void task(signOutDesk)}>{t('Sign out', 'Se déconnecter')}</button> :
                    <button onClick={() => void task(signIn)} disabled={busy}>{t('Continue with Google', 'Continuer avec Google')}</button>)}</div>
        </header>
        {!deskAuth && <p className="cd-warn">{labels(t,new Error('notConfigured'))}</p>}
        {err != null && <p role="alert" className="cd-warn">{labels(t,err)}</p>}
        {notice && <p role="status" className="cd-notice">{notice}</p>}
        {!id && <section className="cd-panel">
            <h1>{t('Open a tournament', 'Ouvrir un tournoi')}</h1>
            <p>{t('Use the tournament link from your convenor, or enter its code below.', 'Utilisez le lien de votre responsable ou saisissez le code du tournoi.')}</p>
            <form className="cd-actions" onSubmit={route}>
                <label>{t('Tournament code', 'Code du tournoi')}<input value={target} onChange={e => setTarget(e.target.value.trim().toLowerCase())} pattern="[a-z0-9][a-z0-9\-]{2,47}" required /></label>
                <button className="cd-primary">{t('Open', 'Ouvrir')}</button>
            </form>
            <p><a href="/">{t('2026 archive', 'Archives 2026')}</a></p>
        </section>}
        {id && <><nav className="cd-actions" aria-label={t('Views','Vues')}>
            <button aria-pressed={view==='public'} onClick={() => {setView('public');setErr(undefined);}}>{t('Public ladder', 'Tableau public')}</button>
            {user?.emailVerified && <button aria-pressed={view==='skip'} onClick={() => {setView('skip');setErr(undefined);}}>{t('My team · skip', 'Mon équipe · capitaine')}</button>}
            {canConvene && <button aria-pressed={view==='organize'} onClick={() => {setView('organize');setErr(undefined);}}>{t('Convenor desk', 'Bureau du tournoi')}</button>}
        </nav>
        {view === 'public' && (pub ? <LadderView key={pub.version} tournamentId={id} t={t} lang={lang} snapshot={pub}
            scores={scores?.version === pub.version ? scores.results : undefined} /> :
            <section className="cd-panel"><h1>{t('Public ladder', 'Tableau public')}</h1>
                {deskAuth && <p>{!slugOK(id) ? t('Invalid tournament code.', 'Code de tournoi invalide.') :
                    publishedState === 'not-published' ? t('Nothing published for this code yet.', 'Aucun tableau publié pour ce code.') :
                    publishedState === 'unavailable' ? t('Could not check the published ladder.', 'Impossible de vérifier le tableau publié.') :
                    t('Checking for the published ladder…', 'Recherche du tableau publié…')}</p>}</section>)}
        {view === 'skip' && <section className="cd-panel"><h1>{t('Your team', 'Votre équipe')}</h1>
            <p>{t('Sign in with the exact Google email given to the convenor. Player details stay private.', 'Utilisez l’adresse Google donnée au responsable. Les noms des joueurs restent privés.')}</p>
            {memberRead && !teams.length && <p>{t('No team is assigned to this email yet.', 'Aucune équipe attribuée à cette adresse.')}</p>}
            {teams.map(team => <TeamEditor key={team.seed + team.name + team.players.join('|')} team={team} t={t} busy={busy} save={value =>
                void task(() => saveOwnTeam(id,value), t('Team saved.', 'Équipe enregistrée.'))} />)}
        </section>}
        {view === 'organize' && canConvene && adminRead && user && <Organizer key={id} t={t} lang={lang} busy={busy}
            draft={draft} teams={teams} pub={pub} scores={scores} task={task} owner={user.uid} id={id} />}
        </>}
    </main>;
}

function TeamEditor({team, t, busy, managed, save}: {
    team: Team; t: Translate; busy: boolean; managed?: boolean; save: (team: Team) => void;
}) {
    const [value, set] = useState(team);
    const edit = <K extends keyof Team>(key: K, next: Team[K]) => set(prev => ({...prev,[key]:next}));
    return <form className="cd-team" onSubmit={e => {
        e.preventDefault(); save({...value, name: value.name.trim(), skipName: value.skipName.trim(),
            skipEmail: value.skipEmail.trim().toLowerCase()});
    }}>
        {managed && <><label>{t('Seed / position', 'Tête de série / position')}<input type="number" min={1} max={40}
            required value={value.seed} onChange={e => edit('seed', Number(e.target.value))} /></label>
        <label>{t('Skip’s display name', 'Nom du capitaine')}<input required maxLength={80} value={value.skipName} onChange={e => edit('skipName',e.target.value)} /></label>
        <label>{t('Skip’s Google email · private', 'Adresse Google du capitaine · privée')}<input required type="email" maxLength={254} value={value.skipEmail}
            onChange={e => edit('skipEmail',e.target.value)} /></label></>}
        <label>{t('Team name · published', 'Nom public de l’équipe')}<input required maxLength={80} value={value.name}
            onChange={e => edit('name',e.target.value)} /></label>
        {!managed && value.players.map((name,i) => <label key={i}>{t('Player '+(i+1)+' · private', 'Joueur '+(i+1)+' · privé')}
            <input maxLength={80} value={name} onChange={e => edit('players',value.players.map((n,j) => j===i ? e.target.value : n) as Team['players'])} /></label>)}
        <button className="cd-primary" disabled={busy}>{managed ? t('Save skip', 'Enregistrer le capitaine') : t('Save team', 'Enregistrer l’équipe')}</button>
    </form>;
}

type Task = (fn: () => unknown | Promise<unknown>, label?: string) => Promise<void>;

function Organizer({id, owner, draft, teams, pub, scores, t, lang, busy, task}: {
    id: string; owner: string; draft: Draft | undefined; teams: Team[]; pub?: Published; scores?: Scoreboard;
    t: Translate; lang: Lang; busy: boolean; task: Task;
}) {
    const [preview, setPreview] = useState<Published>();
    const [previewRevision, setPreviewRevision] = useState(-1);
    const [edit, setEdit] = useState<Team>();
    const [selectedSection, setSection] = useState<'setup'|'scores'>('setup');
    const verifiedPreview = preview && draft && previewRevision === draft.revision ? preview : undefined;
    const newDraft: Draft = {owner,revision:0,title:'Calcutta 2027',date:'2027-01-25',ice:defaultIce()};
    return <section className="cd-panel">
        <h1>{t('Convenor desk','Bureau du tournoi')}</h1>
        {draft && <nav className="cd-actions" aria-label={t('Tournament controls','Options du tournoi')}>
            <button aria-pressed={selectedSection==='setup'} onClick={() => setSection('setup')}>{t('Setup & draft','Configuration et brouillon')}</button>
            {pub && <button aria-pressed={selectedSection==='scores'} onClick={() => setSection('scores')}>{t('Official results','Résultats officiels')}</button>}
        </nav>}
        {selectedSection === 'setup' && <>
            <Settings key={(draft?.revision ?? -1)} draft={draft ?? newDraft} creating={!draft} t={t} lang={lang} busy={busy}
                save={value => void task(() => updateDraft(id,value,!draft),t('Setup saved.', 'Configuration enregistrée.'))} />
            {draft && <>
                <h2>{t('Skips and seed order', 'Capitaines et ordre des équipes')}</h2>
                <p>{t('Assign the exact Google address each skip will use. Share this tournament link yourself. The public ladder shows only published team names.',
                    'Attribuez l’adresse Google de chaque capitaine et transmettez vous-même le lien du tournoi. Seuls les noms d’équipe publiés sont visibles.')}</p>
                <div className="cd-actions"><button onClick={() => void task(() => navigator.clipboard.writeText(location.origin + path(id)),
                    t('Tournament link copied.','Lien du tournoi copié.'))}>{t('Copy tournament link','Copier le lien du tournoi')}</button>
                    <button onClick={() => setEdit({...blankTeam(), seed: (teams[teams.length-1]?.seed ?? 0)+1})}>
                        {t('Add skip', 'Ajouter un capitaine')}</button></div>
                <ul className="cd-rows">{teams.map(team => <li key={team.seed}>
                    <span><b>{team.seed} · {team.name}</b><br/>{team.skipName} · {team.skipEmail}</span>
                    <span className="cd-actions"><button onClick={() => setEdit(team)}>{t('Edit','Modifier')}</button>
                        <button disabled={busy} onClick={() => {
                            if (window.confirm(t('Remove this team from the draft?', 'Retirer cette équipe du brouillon?')))
                                void task(() => saveSeat(id,null,team.seed),t('Team removed from draft.', 'Équipe retirée du brouillon.'));
                        }}>{t('Remove','Retirer')}</button></span>
                </li>)}</ul>
                {edit && <TeamEditor key={edit.seed + edit.skipEmail} managed team={edit} t={t} busy={busy} save={team => void task(async () => {
                    const incumbent = teams.find(q => q.seed === team.seed);
                    if (incumbent && incumbent.seed !== edit.seed || team.seed !== edit.seed && teams.some(q => q.seed === edit.seed))
                        throw new Error('invalidSeed');
                    if (teams.some(q => q.seed !== team.seed && q.skipEmail === team.skipEmail)) throw new Error('duplicateSkip');
                    await saveSeat(id,team,team.seed);setEdit(undefined);
                }, t('Skip saved.', 'Capitaine enregistré.'))} />}
                {edit && <button onClick={() => setEdit(undefined)}>{t('Cancel','Annuler')}</button>}
                <h2>{t('Build and publish the ladder', 'Générer et publier le tableau')}</h2>
                <div className="cd-actions"><button className="cd-primary" disabled={busy || teams.length<2}
                    onClick={() => void task(() => {setPreview(undefined);setPreview(publicDraft(draft,teams,(pub?.version ?? 0)+1));setPreviewRevision(draft.revision);})}>
                    {t('Generate draft', 'Générer le brouillon')}</button>
                    {verifiedPreview && <button disabled={busy} onClick={() => {
                        if (window.confirm(t('Publish these team names and game slots?', 'Publier ces noms d’équipe et horaires?')))
                            void task(() => publish(id,draft,teams,verifiedPreview),t('Public ladder updated.','Tableau public mis à jour.'));
                    }}>{t('Publish draft','Publier le brouillon')}</button>}</div>
                {preview && !verifiedPreview && <p>{t('Setup changed; generate a new draft before publishing.', 'La configuration a changé; générez un nouveau brouillon.')}</p>}
                {verifiedPreview && <LadderView tournamentId={id} t={t} lang={lang} snapshot={verifiedPreview} />}
            </>}
        </>}
        {selectedSection === 'scores' && pub && <LadderView tournamentId={id} t={t} lang={lang} snapshot={pub}
            scores={scores?.version === pub.version ? scores.results : undefined}
            write={scores?.version === pub.version ? (idGame, value) => void task(() => officialScore(id,pub.version,idGame,value),
                t('Official results updated.', 'Résultats officiels mis à jour.')) : undefined} busy={busy} />}
    </section>;
}

function Settings({draft, creating, t, lang, busy, save}: {
    draft: Draft; creating: boolean; t: Translate; lang: Lang; busy: boolean; save: (draft: Draft) => void;
}) {
    const [form, setForm] = useState(draft);
    const ice = form.ice;
    const editIce = (change: Partial<IceSettings>) => setForm(prev => ({...prev,ice:{...prev.ice,...change}}));
    const update = (id: string, change: Partial<Draw>) => editIce({draws: ice.draws.map(d => d.id === id ? {...d,...change} : d)});
    const add = (draw: Draw) => editIce({draws:[...ice.draws,draw].sort((a,b)=>a.starts-b.starts)});
    return <form onSubmit={e => {e.preventDefault();save({...form,title:form.title.trim()});}}>
        <div className="cd-form">
            <label>{t('Tournament name', 'Nom du tournoi')}<input value={form.title} onChange={e => setForm({...form,title:e.target.value})} required maxLength={100} /></label>
            <label>{t('Monday date · Montréal time','Date du lundi · heure de Montréal')}<input type="date" value={form.date}
                required onChange={e => setForm({...form,date:e.target.value})} /></label>
            <label>{t('Game length (minutes)','Durée du match (minutes)')}<input type="number" required min={30} max={240} value={ice.gameMinutes}
                onChange={e => editIce({gameMinutes:Number(e.target.value)})} /></label>
            <label>{t('Minimum start-to-start gap (minutes)','Écart entre débuts de matchs (minutes)')}<input type="number" required min={ice.gameMinutes} max={600}
                value={ice.gapMinutes} onChange={e => editIce({gapMinutes:Number(e.target.value)})} /></label>
        </div>
        <details><summary>{t('Available draws and finals','Plages disponibles et finales')}</summary>
            <p>{t('Confirm every draw with the club. No closing dinner or post-finals awards ice. Optional opening weekend is off by default.',
                'Confirmez les plages avec le club. Aucune glace pendant le souper ou la remise des prix. Le premier week-end est désactivé par défaut.')}</p>
            <div className="cd-form">
                {(['saturdayFinals','sundayFinals'] as const).map((key,i) => <label key={key}>
                    {i===0 ? t('Saturday finals draw','Plage des finales samedi') : t('Sunday finals draw','Plage des finales dimanche')}
                    <select value={ice[key]} onChange={e => editIce({[key]: e.target.value})} required>
                        {ice.draws.filter(d => Math.floor(d.starts/1440) === i+5).map(d => <option key={d.id} value={d.id}>{d.id} · {clock(d.starts)}</option>)}
                    </select></label>)}</div>
            <ul className="cd-rows">
                {defaultDraws().map(template => {
                    const d = ice.draws.find(x => x.id === template.id);
                    const label = template.tier === 'overflow' ? t('Opening weekend','Premier week-end') :
                        template.tier === 'wednesday' ? t('Wednesday fallback','Mercredi au besoin') : t('Regular ice','Plage régulière');
                    return <li key={template.id}><label className="cd-check"><input type="checkbox" checked={Boolean(d)}
                        onChange={e => e.target.checked ? add(template) : editIce({draws:ice.draws.filter(x => x.id!==template.id)})}
                        disabled={ice.saturdayFinals===template.id || ice.sundayFinals===template.id} />
                        {drawDate(form.date,d?.starts ?? template.starts,lang)} · {label}</label>
                        {d && <label>{t('Start','Début')}<input type="time" required value={clock(d.starts)}
                            onChange={e => {
                                if (!e.target.value) return;
                                const [h,m]=e.target.value.split(':').map(Number);update(d.id,{starts:Math.floor(template.starts/1440)*1440+h*60+m});
                            }} /></label>}
                        {d && <span className="cd-actions">{[1,2,3].map(n => <label key={n} className="cd-check">
                            <input type="checkbox" disabled={d.sheets.length===1 && d.sheets.includes(n)} checked={d.sheets.includes(n)}
                                onChange={e => update(d.id,{sheets:e.target.checked ? [...d.sheets,n].sort() : d.sheets.filter(k=>k!==n)})} />
                            {t('Sheet','Piste')} {n}</label>)}</span>}
                    </li>;
                })}
            </ul>
            <label className="cd-check"><input type="checkbox" disabled={!ice.draws.some(d=>d.tier==='overflow')}
                checked={ice.allowSevenWithOverflow} onChange={e => editIce({allowSevenWithOverflow:e.target.checked})} />
                {t('Allow seven games only if opening-weekend ice is needed','Permettre sept matchs seulement si le premier week-end est nécessaire')}</label>
        </details>
        <button disabled={busy} className="cd-primary">{creating ? t('Create tournament','Créer le tournoi') : t('Save setup','Enregistrer la configuration')}</button>
    </form>;
}

function ScoreForm({row, t, busy, write}: {
    row: ResolvedGame; t: Translate; busy: boolean; write: (result: {winner:number;scores?:[number,number]} | null) => void
}) {
    const [a,setA] = useState(row.result?.scores?.[0]?.toString() ?? '');
    const [b,setB] = useState(row.result?.scores?.[1]?.toString() ?? '');
    return <form className="cd-score" onSubmit={e => {
        e.preventDefault();const scores:[number,number]=[Number(a),Number(b)];
        const winner = row.teams[scores[0]>scores[1]?0:1];
        if (winner != null) write({winner,scores});
    }}>
        <label>{t('First team','Première équipe')}<input aria-label={t('First team score','Pointage première équipe')} type="number" min={0} max={99} required value={a} onChange={e=>setA(e.target.value)} /></label>
        <label>{t('Second team','Deuxième équipe')}<input aria-label={t('Second team score','Pointage deuxième équipe')} type="number" min={0} max={99} required value={b} onChange={e=>setB(e.target.value)} /></label>
        <button disabled={busy || a==='' || b==='' || Number(a)===Number(b)}>{t('Save score','Enregistrer')}</button>
        {row.result && <button type="button" disabled={busy} onClick={() => write(null)}>{t('Clear result','Effacer le résultat')}</button>}
    </form>;
}

function LadderView({t,lang,snapshot,scores,write,tournamentId,busy=false}: {
    tournamentId:string;
    t: Translate;lang: Lang;snapshot: Published;scores?: Scoreboard['results'];
    write?: (id:string,result:{winner:number;scores?:[number,number]}|null) => void;busy?:boolean;
}) {
    const [team,setTeam] = useState<number|undefined>();
    const [mode,setMode] = useState<'draws'|'ladder'>('ladder');
    const resolved = useMemo(() => resolveGames(snapshot.games,scores),[snapshot.games,scores]);
    const filter = team == null ? null : scheduleForTeam(resolved,team);
    const draws = new Map(snapshot.draws.map(d => [d.id,d]));
    const teams = new Map(snapshot.teams.map(q => [q.seed,q.name]));
    const name = (id: number|null) => id == null ? t('To be decided','À déterminer') : teams.get(id) ?? String(id);
    const rowAt = (row: ResolvedGame) => draws.get(snapshot.ice[row.game.id]?.draw)?.starts ?? 0;
    const compare = (a: ResolvedGame,b: ResolvedGame) => rowAt(a)-rowAt(b) ||
        snapshot.ice[a.game.id].sheet-snapshot.ice[b.game.id].sheet;
    const card = (row: ResolvedGame, routes?: ReturnType<typeof scheduleForTeam>[number]) => {
        const ice = snapshot.ice[row.game.id]; const start = rowAt(row);
        return <li className="cd-game" key={row.game.id}>
            <header><b>{row.game.id.replace('_',' ')}</b><span>{drawDate(snapshot.date,start,lang)} · {t('Sheet','Piste')} {ice.sheet}</span></header>
            {row.game.inputs.map((f,i) => <div className={'cd-side ' +(row.result && row.result.winner===row.teams[i] ? 'cd-winner':'')} key={i}>
                <span>{row.teams[i]!=null ? name(row.teams[i]) : ('game' in f ?
                    (f.result==='win' ? t('Winner of ','Gagnant de ') : t('Loser of ','Perdant de '))+f.game.replace('_',' ') : name(f.team))}</span>
                {row.result?.scores && <b>{row.result.scores[i]}</b>}</div>)}
            {routes && !routes.confirmed && <details><summary>{t('How this game becomes yours','Comment accéder à ce match')}</summary>
                {routes.routes.map((route,i) => <p key={i}>{Object.entries(route.conditions).map(([game,result])=>
                    (result==='win' ? t('Win ','Gagner ') : t('Lose ','Perdre '))+game.replace('_',' ')).join(t(' → ',' → '))}</p>)}</details>}
            {write && row.teams.every(x=>x!=null) && <ScoreForm key={JSON.stringify(row.result ?? {})} row={row} t={t} busy={busy} write={result=>write(row.game.id,result)} />}
        </li>;
    };
    const createCalendar = (kind: 'confirmed' | 'possible') => {
        if (!filter || team == null) return;
        const content = buildTeamCalendar(snapshot,filter,tournamentId,team,kind,lang);
        const url = URL.createObjectURL(new Blob([content],{type:'text/calendar;charset=utf-8'}));
        const link = document.createElement('a');
        link.href = url;
        link.download = `calcutta-2027-${tournamentId}-team-${team}-${kind}.ics`;
        document.body.append(link);
        link.click();
        link.remove();
        window.setTimeout(()=>URL.revokeObjectURL(url),2000);
    };
    const divisions = [...new Set(resolved.map(row => row.game.division))];
    return <section className="cd-ladder">
        <h2>{snapshot.title}</h2><p>{snapshot.teams.length} {t('teams','équipes')} · {snapshot.games.length} {t('games','matchs')} · {t('Montréal time','Heure de Montréal')}</p>
        <div className="cd-actions">
            <button aria-pressed={mode==='ladder'} onClick={()=>{setTeam(undefined);setMode('ladder');}}>{t('By division','Par division')}</button>
            <button aria-pressed={mode==='draws'} onClick={()=>{setTeam(undefined);setMode('draws');}}>{t('By draw','Par plage')}</button>
            <label>{t('Team schedule','Horaire d’équipe')}<select value={team??''} onChange={e=>setTeam(e.target.value ? Number(e.target.value) : undefined)}>
                <option value="">{t('All teams','Toutes les équipes')}</option>
                {snapshot.teams.map(q=><option value={q.seed} key={q.seed}>{q.name}</option>)}</select></label>
        </div>
        {filter ? <>
            <h3>{t('Confirmed games','Matchs confirmés')} {calendarSlots(snapshot,filter,'confirmed').length > 0 &&
                <button onClick={()=>createCalendar('confirmed')}>{t('Export upcoming confirmed games','Exporter les matchs confirmés à venir')}</button>}</h3>
            <ul className="cd-grid">{filter.filter(r=>r.confirmed).sort(compare).map(r=>card(r,r))}</ul>
            <h3>{t('Possible games','Matchs possibles')}</h3>
            {calendarSlots(snapshot,filter,'possible').length > 0 && <button onClick={()=>createCalendar('possible')}>
                {t('Download tentative time holds','Télécharger les plages provisoires')}
            </button>}
            <p>{t('Calendar downloads are snapshots, not live feeds. Import tentative holds separately so you can remove them as the ladder changes.',
                'Les calendriers téléchargés sont des instantanés, sans mise à jour automatique. Importez les plages provisoires séparément pour pouvoir les retirer lorsque le tableau change.')}
                {!validCalendarDuration(snapshot.gameMinutes) && ' ' + t(
                    `This older schedule uses the ${LEGACY_GAME_MINUTES}-minute default.`,
                    `Cet ancien horaire utilise la durée par défaut de ${LEGACY_GAME_MINUTES} minutes.`)}</p>
            <ul className="cd-grid">{filter.filter(r=>!r.confirmed).sort(compare).map(r=>card(r,r))}</ul>
        </> : mode==='draws' ? <ul className="cd-grid">{[...resolved].sort(compare).map(r=>card(r))}</ul> :
            divisions.map(d=><section key={d}><h3>{d==='Q' ? t('Qualifying','Qualification') : d==='P' ?
                t('Placement games','Matchs de classement') : t('Division ','Division ')+d}</h3>
                <ul className="cd-grid">{resolved.filter(r=>r.game.division===d).map(r=>card(r))}</ul></section>)}
    </section>;
}
