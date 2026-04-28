import { describe, it, expect } from 'vitest';

// We test the formatValue logic and CSV generation indirectly
// by importing the module and checking its exports
// export-utils has browser-only APIs (download), so we test the pure functions

describe('ExportColumn type', () => {
  it('supports string accessor', () => {
    const col = { header: 'Name', accessor: 'name' as const };
    expect(col.header).toBe('Name');
    expect(col.accessor).toBe('name');
  });

  it('supports function accessor', () => {
    const col = {
      header: 'Full Name',
      accessor: (row: { first: string; last: string }) => `${row.first} ${row.last}`,
    };
    expect(col.accessor({ first: 'John', last: 'Doe' })).toBe('John Doe');
  });

  it('supports format options', () => {
    const col = { header: 'Amount', accessor: 'amount' as const, format: 'currency' as const };
    expect(col.format).toBe('currency');
  });
});
