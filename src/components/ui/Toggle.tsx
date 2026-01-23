interface ToggleProps {
    checked: boolean;
    onChange: () => void;
    labelOn: string;
    labelOff: string;
    id: string;
}

export function Toggle({ checked, onChange, labelOn, labelOff, id }: ToggleProps) {
    const isActive = checked;
    return (
        <button
            type="button"
            id={id}
            onClick={onChange}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-4)',
                width: '100%',
                padding: 'var(--space-4)',
                background: 'var(--bg-surface)',
                border: isActive ? '2px solid var(--color-success)' : '2px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
                textAlign: 'left'
            }}
        >
            <div style={{
                width: '52px',
                height: '32px',
                background: isActive ? 'var(--color-success)' : 'var(--text-muted)',
                borderRadius: 'var(--radius-full)',
                position: 'relative',
                flexShrink: 0,
                transition: 'background var(--transition-normal)'
            }}>
                <div style={{
                    position: 'absolute',
                    top: '4px',
                    left: isActive ? '24px' : '4px',
                    width: '24px',
                    height: '24px',
                    background: 'white',
                    borderRadius: '50%',
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'left var(--transition-normal)'
                }} />
            </div>

            <div>
                <div style={{
                    fontWeight: 'var(--font-weight-bold)',
                    fontSize: 'var(--font-size-base)',
                    color: isActive ? 'var(--color-success)' : 'var(--text-secondary)'
                }}>
                    {isActive ? labelOn : labelOff}
                </div>
            </div>
        </button>
    );
}
