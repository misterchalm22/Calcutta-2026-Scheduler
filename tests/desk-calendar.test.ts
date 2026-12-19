import { describe, expect, it } from 'vitest';
import { buildTeamCalendar, calendarSlots, montrealDrawInstant } from '../src/ladder2027/calendar';
import { defaultIce, publicDraft, resolveGames, scheduleForTeam } from '../src/ladder2027/desk';
import type { Published } from '../src/ladder2027/desk';

const team = [{seed:1,name:'Équipe; bleue, A\\B\r\nX-ATTACK:NOT A FIELD',skipName:'Private',skipEmail:'a@example.test',players:['','','',''] as [string,string,string,string]}];
const schedule = publicDraft({owner:'owner',revision:1,title:'Calcutta 2027 · '+'é'.repeat(50),
    date:'2027-01-25',ice:defaultIce()}, [...team, {...team[0],seed:2,skipEmail:'b@example.test'}], 1);
const useRows = scheduleForTeam(resolveGames(schedule.games),1);
const opening = useRows.find(row=>row.confirmed)!;
const possible = useRows.find(row=>!row.confirmed)!;
const alternate = {...possible,game:{...possible.game,id:'ALT'}};
const duplicate = {...possible,game:{...possible.game,id:'DUP'}};
const snapshot: Published = {...schedule,gameMinutes:95,draws:[
    {id:'one',starts:20*60,sheets:[1],tier:'regular'},
    {id:'two',starts:2*1440+21*60,sheets:[2],tier:'regular'},
    {id:'two-on-other-sheet',starts:2*1440+21*60,sheets:[3],tier:'regular'},
],ice:{[opening.game.id]:{draw:'one',sheet:1},[possible.game.id]:{draw:'one',sheet:1},
    ALT:{draw:'two',sheet:2},DUP:{draw:'two-on-other-sheet',sheet:3}}};
const options = (mode:'confirmed'|'possible', lang:'en'|'fr') =>
    buildTeamCalendar(snapshot,[opening,possible,alternate,duplicate],'fixture-cup',1,mode,lang,0);
const unfolded = (s:string) => s.replace(/\r\n[ \t]/g,'');
const eventCount = (s:string) => (s.match(/BEGIN:VEVENT/g)??[]).length;

describe('2027 calendar snapshots',()=>{
    it('exports only the selected kind and deduplicates possible holds by start',()=>{
        const confirmed=options('confirmed','en'), holds=options('possible','fr');
        expect(eventCount(confirmed)).toBe(1);
        expect(confirmed).toContain('STATUS:CONFIRMED');
        expect(eventCount(holds)).toBe(1);
        expect(holds).toContain('STATUS:TENTATIVE');
        expect(unfolded(holds)).toContain('Plage provisoire');
        expect(holds).not.toContain('LOCATION:');
        expect(calendarSlots(snapshot,[{...opening,result:{winner:1}},possible],'confirmed')).toEqual([]);
        expect(calendarSlots(snapshot,[{...opening,result:{winner:1}},possible],'possible')).toEqual([]);
    });
    it('writes real UTC start and organizer-configured end through rollover',()=>{
        const confirmed=options('confirmed','en'), holds=options('possible','fr');
        expect(confirmed).toContain('DTSTART:20270126T010000Z');
        expect(confirmed).toContain('DTEND:20270126T023500Z');
        expect(holds).toContain('DTSTART:20270128T020000Z');
        expect(holds).toContain('DTEND:20270128T033500Z');
        expect(new Date(montrealDrawInstant('2027-07-15',20*60)).toISOString()).toBe('2027-07-16T00:00:00.000Z');
        expect(()=>montrealDrawInstant('2027-03-14',150)).toThrow(RangeError);
    });
    it('escapes text, folds UTF-8 safely, and keeps stable tournament-scoped UIDs',()=>{
        const fr=options('confirmed','fr'), uid=(s:string)=>unfolded(s).match(/^UID:(.*)$/m)?.[1];
        expect(uid(fr)).toBe(uid(options('confirmed','en')));
        expect(uid(options('possible','en'))).not.toBe(uid(fr));
        expect(uid(buildTeamCalendar(snapshot,[opening],'different-fixture',1,'confirmed','fr'))).not.toBe(uid(fr));
        expect(unfolded(fr)).toContain('Équipe\\; bleue\\, A\\\\B\\nX-ATTACK:NOT A FIELD');
        expect(fr).not.toMatch(/^X-ATTACK:/m);
        expect(fr.split('\r\n').every(s=>Buffer.byteLength(s)<=75)).toBe(true);
    });
    it('publishes the default and uses it for snapshots from older releases',()=>{
        expect(schedule.gameMinutes).toBe(120);
        const old=buildTeamCalendar({...snapshot,gameMinutes:undefined},[opening],'fixture-cup',1,'confirmed','en',0);
        expect(old).toContain('DTEND:20270126T030000Z');
    });
});
