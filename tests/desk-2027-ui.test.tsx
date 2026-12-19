import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import DeskApp from '../src/ladder2027/DeskApp';

vi.mock('../src/ladder2027/deskStore', () => ({ deskAuth: null }));

function renderRoute(pathname: string, storedLanguage: string | null) {
    vi.stubGlobal('window', {
        location: { pathname },
        localStorage: { getItem: (key: string) => key === 'calcutta-2027-language' ? storedLanguage : null },
    });
    return renderToStaticMarkup(<DeskApp />);
}

afterEach(() => vi.unstubAllGlobals());

describe('Calcutta 2027 desk browser entry points', () => {
    it('restores the selected language on fresh renders of both routes', () => {
        expect(renderRoute('/2027/', 'fr')).toContain('Ouvrir un tournoi');
        expect(renderRoute('/2027/calcutta-2027', 'fr')).toContain('Tableau public');
        expect(renderRoute('/2027/', null)).toContain('Open a tournament');
    });

    it('shows the unconfigured status without a permanent loading message', () => {
        const html = renderRoute('/2027/calcutta-2027', null);
        expect(html).toContain('This host has no 2027 backend configured.');
        expect(html).toContain('Public ladder');
        expect(html).not.toContain('Checking for the published ladder');
    });
});
