import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { subDays } from 'date-fns';
import { ChallengeDetailsSheet } from './ChallengeDetailsSheet';
import { useChallengesStore } from '../../store/challengesStore';
import { formatDisplayDate, toDateString, today } from '../../utils/dateUtils';

const yesterday = toDateString(subDays(new Date(), 1));
const challenge = { id: 'a', name: 'Медитація', color: '#7CB9A8', createdAt: '2026-01-01', order: 0 };

beforeEach(() => {
  useChallengesStore.setState({
    challenges: [challenge],
    logs: [{ challengeId: 'a', date: today(), completedAt: new Date().toISOString() }],
  });
});

const dayButton = (date: string) =>
  screen.getByRole('button', { name: new RegExp(`^${formatDisplayDate(date)}:`) });

describe('ChallengeDetailsSheet', () => {
  it('показує назву, статистику й календар', () => {
    render(<ChallengeDetailsSheet challengeId="a" onEdit={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByText('Медитація')).toBeInTheDocument();
    expect(screen.getByText('поточна серія')).toBeInTheDocument();
    expect(screen.getByText('Останні 5 тижнів')).toBeInTheDocument();
  });

  it('тап по пропущеному дню відмічає його, повторний — знімає', async () => {
    render(<ChallengeDetailsSheet challengeId="a" onEdit={vi.fn()} onClose={vi.fn()} />);
    const has = () => useChallengesStore.getState().logs.some(l => l.date === yesterday);

    await userEvent.click(dayButton(yesterday));
    expect(has()).toBe(true);
    await userEvent.click(dayButton(yesterday));
    expect(has()).toBe(false);
  });

  it('«Редагувати» передає челендж', async () => {
    const onEdit = vi.fn();
    render(<ChallengeDetailsSheet challengeId="a" onEdit={onEdit} onClose={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Редагувати' }));
    expect(onEdit).toHaveBeenCalledWith(expect.objectContaining({ id: 'a' }));
  });

  it('нічого не рендерить для видаленого челенджу', () => {
    const { container } = render(<ChallengeDetailsSheet challengeId="zzz" onEdit={vi.fn()} onClose={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });
});
