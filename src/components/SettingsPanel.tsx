/**
 * Settings Panel Component
 * Controls for saving preferences and app settings
 */

import { Card, Button, Toggle } from './ui';
import {
    DATA_EXPIRY_DATE,
    WEBSITE_LOCKOUT_DATE
} from '../data/config';
import type { Language } from '../data/i18n';
import { translations } from '../data/i18n';

interface SettingsPanelProps {
    saveEnabled: boolean;
    onToggleSave: () => void;
    onClearData: () => void;
    onChangeTeam: () => void;
    lang: Language;
}

export function SettingsPanel({
    saveEnabled,
    onToggleSave,
    onClearData,
    onChangeTeam,
    lang
}: SettingsPanelProps) {
    const t = translations[lang];

    const formatDate = (date: Date) => {
        return date.toLocaleDateString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <Card className="mt-4">
            <h3 className="mb-4">⚙️ {t.settingsTitle}</h3>

            {/* VERY OBVIOUS Save Toggle */}
            <div style={{ marginBottom: 'var(--space-6)' }}>
                <label style={{
                    display: 'block',
                    marginBottom: 'var(--space-2)',
                    fontWeight: 600
                }}>
                    {t.saveData}
                </label>
                <p className="text-sm text-muted mb-3">
                    {t.saveDataDesc}
                </p>
                <Toggle
                    id="save-toggle"
                    checked={saveEnabled}
                    onChange={onToggleSave}
                    labelOn={t.dataOn}
                    labelOff={t.dataOff}
                />
            </div>

            {/* Important dates */}
            <div style={{
                background: 'var(--bg-surface-subtle)',
                padding: 'var(--space-4)',
                borderRadius: 'var(--radius-md)',
                marginBottom: 'var(--space-4)'
            }}>
                <div style={{
                    display: 'grid',
                    gap: 'var(--space-3)',
                    fontSize: 'var(--font-size-sm)'
                }}>
                    <div>
                        <strong>📅 {t.siteAvailable}:</strong>
                        <div className="text-muted">{formatDate(WEBSITE_LOCKOUT_DATE)}</div>
                    </div>
                    {saveEnabled && (
                        <div>
                            <strong>🗑️ {t.dataWillExpire}:</strong>
                            <div className="text-muted">{formatDate(DATA_EXPIRY_DATE)}</div>
                        </div>
                    )}
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
                <Button variant="outline" onClick={onChangeTeam} className="flex-1">
                    🔄 {t.changeTeam}
                </Button>
                <Button
                    variant="danger"
                    onClick={() => {
                        if (confirm(t.confirmClear)) {
                            onClearData();
                        }
                    }}
                    className="flex-1"
                >
                    🗑️ {t.clearData}
                </Button>
            </div>
        </Card>
    );
}
