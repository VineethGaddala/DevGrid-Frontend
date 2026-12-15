import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmSpecializationModal } from './RoleTargetPage';
import type { RoleStack } from '../types/roleTarget';

const sampleSpecialization: RoleStack = {
  id: 'path-mern',
  title: 'MERN Stack',
  description: 'MongoDB, Express, React, and Node.js specialization.',
  salary: '6-12 LPA',
  complexity: 'Intermediate',
  employers: ['Startups', 'Product companies'],
  fresherDemand: 85,
  availability: true,
  hasLearningNodes: true,
  techStack: 'MongoDB, Express, React, Node.js',
};

describe('ConfirmSpecializationModal', () => {
  it('asks the user to confirm and warns that there is no undo action', () => {
    const html = renderToStaticMarkup(
      <ConfirmSpecializationModal
        specialization={sampleSpecialization}
        isLoading={false}
        onCancel={vi.fn()}
        onConfirm={vi.fn()}
      />,
    );

    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain('Select MERN Stack?');
    expect(html).toContain('Are you sure you want to select');
    expect(html).toContain('No undo after selection');
    expect(html).toContain('cannot be undone');
    expect(html).toContain('Cancel');
    expect(html).toContain('Yes, Confirm Selection');
  });

  it('disables actions and shows loading text while submitting', () => {
    const html = renderToStaticMarkup(
      <ConfirmSpecializationModal
        specialization={sampleSpecialization}
        isLoading={true}
        onCancel={vi.fn()}
        onConfirm={vi.fn()}
      />,
    );

    expect(html).toContain('Selecting...');
    expect(html).toContain('disabled=""');
  });
});
