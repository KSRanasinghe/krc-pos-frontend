import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import PaginationControls from './PaginationControls';

describe('PaginationControls', () => {
  it('renders nothing when there are no results', () => {
    const { container } = render(
      <PaginationControls page={0} totalPages={0} totalElements={0} onPageChange={vi.fn()} />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('shows the current page, total pages and total count', () => {
    render(
      <PaginationControls page={1} totalPages={4} totalElements={35} onPageChange={vi.fn()} />
    );

    expect(screen.getByText('Page 2 of 4 (35 total)')).toBeInTheDocument();
  });

  it('disables the previous button on the first page', () => {
    render(
      <PaginationControls page={0} totalPages={3} totalElements={25} onPageChange={vi.fn()} />
    );

    expect(screen.getAllByRole('button')[0]).toBeDisabled();
  });

  it('disables the next button on the last page', () => {
    render(
      <PaginationControls page={2} totalPages={3} totalElements={25} onPageChange={vi.fn()} />
    );

    expect(screen.getAllByRole('button')[1]).toBeDisabled();
  });

  it('calls onPageChange with the next page number when next is clicked', async () => {
    const onPageChange = vi.fn();
    const user = userEvent.setup();
    render(
      <PaginationControls page={0} totalPages={3} totalElements={25} onPageChange={onPageChange} />
    );

    await user.click(screen.getAllByRole('button')[1]);

    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it('calls onPageChange with the previous page number when prev is clicked', async () => {
    const onPageChange = vi.fn();
    const user = userEvent.setup();
    render(
      <PaginationControls page={1} totalPages={3} totalElements={25} onPageChange={onPageChange} />
    );

    await user.click(screen.getAllByRole('button')[0]);

    expect(onPageChange).toHaveBeenCalledWith(0);
  });
});
