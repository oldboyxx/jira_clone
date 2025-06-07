import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

import Select from './index'; // Assuming index.jsx is the main export

const options = [
  { value: '1', label: 'Option 1' },
  { value: '2', label: 'Option 2' },
  { value: '3', label: 'Option 3' },
];

describe('Select', () => {
  test('renders with placeholder and default ARIA attributes', () => {
    render(<Select options={options} placeholder="Select an option" />);
    const selectButton = screen.getByRole('button', { name: /select an option/i });
    expect(selectButton).toBeInTheDocument();
    expect(selectButton).toHaveAttribute('aria-haspopup', 'listbox');
    expect(selectButton).toHaveAttribute('aria-expanded', 'false');
  });

  test('renders with an initial value', () => {
    render(<Select options={options} value="1" />);
    // The value "Option 1" should be visible.
    // ValueContainer > specific element or text. This might need adjustment based on renderValue or structure.
    expect(screen.getByText('Option 1')).toBeInTheDocument();
  });

  test('renders with an initial multi-value', () => {
    render(<Select options={options} value={['1', '2']} isMulti />);
    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.getByText('Option 2')).toBeInTheDocument();
  });

  test('opens dropdown on click, updates aria-expanded, and shows options', async () => {
    render(<Select options={options} placeholder="Test Placeholder" />);
    const selectButton = screen.getByRole('button', { name: /test placeholder/i });

    fireEvent.click(selectButton);
    expect(selectButton).toHaveAttribute('aria-expanded', 'true');

    // Options should be visible
    await waitFor(() => {
      options.forEach(option => {
        expect(screen.getByText(option.label)).toBeInTheDocument();
        // Also check role="option"
        expect(screen.getByText(option.label)).toHaveAttribute('role', 'option');
      });
    });
  });

  test('selects an option and calls onChange (single select)', async () => {
    const handleChange = jest.fn();
    render(<Select options={options} onChange={handleChange} placeholder="Select one" />);
    const selectButton = screen.getByRole('button', { name: /select one/i });

    fireEvent.click(selectButton); // Open dropdown

    // Click on the first option
    const option1 = await screen.findByText('Option 1');
    fireEvent.click(option1);

    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(handleChange).toHaveBeenCalledWith('1');

    // Dropdown should close
    expect(selectButton).toHaveAttribute('aria-expanded', 'false');
    // Value should update in the button display
    expect(screen.getByText('Option 1')).toBeInTheDocument();
  });

  test('selects multiple options and calls onChange (multi select)', async () => {
    const handleChange = jest.fn();
    render(<Select options={options} onChange={handleChange} isMulti value={[]} />);
    const selectButton = screen.getByRole('button'); // Placeholder might not be there if value is []

    // Open dropdown
    fireEvent.click(selectButton);
    const option1 = await screen.findByText('Option 1');
    fireEvent.click(option1);
    expect(handleChange).toHaveBeenCalledWith(['1']);

    // Dropdown might stay open for multi-select, depends on implementation
    // For this component, it seems to close. Let's assume it opens again for next selection.
    fireEvent.click(selectButton);
    const option2 = await screen.findByText('Option 2');
    fireEvent.click(option2);
    // onChange is called with the new array including the new value
    expect(handleChange).toHaveBeenCalledWith(expect.arrayContaining(['1', '2']));
    // The order might not be guaranteed, or it might be. If it is: .toHaveBeenCalledWith(['1', '2'])
  });

  test('shows correct aria-selected for options (single select)', async () => {
    render(<Select options={options} value="2" placeholder="Select one" />);
    const selectButton = screen.getByRole('button');
    fireEvent.click(selectButton); // Open dropdown

    await waitFor(() => {
      expect(screen.getByText('Option 1')).toHaveAttribute('aria-selected', 'false');
      expect(screen.getByText('Option 2')).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByText('Option 3')).toHaveAttribute('aria-selected', 'false');
    });
  });

  test('shows correct aria-selected for options (multi select)', async () => {
    render(<Select options={options} value={['1', '3']} isMulti />);
    const selectButton = screen.getByRole('button');
    fireEvent.click(selectButton); // Open dropdown

    await waitFor(() => {
      expect(screen.getByText('Option 1')).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByText('Option 2')).toHaveAttribute('aria-selected', 'false');
      expect(screen.getByText('Option 3')).toHaveAttribute('aria-selected', 'true');
    });
  });

  test('applies aria-invalid when invalid prop is true', () => {
    render(<Select options={options} invalid />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-invalid', 'true');
  });

  test('does not have aria-invalid by default', () => {
    render(<Select options={options} />);
    // Using queryByRole to check for absence without throwing error if not found
    const button = screen.queryByRole('button');
    // It should not have aria-invalid="true". If the attribute is absent or aria-invalid="false", it's fine.
    // Testing for absence of "true" value.
    expect(button).not.toHaveAttribute('aria-invalid', 'true');
    // More specific: check if undefined or "false"
    const ariaInvalid = button.getAttribute('aria-invalid');
    expect(ariaInvalid === null || ariaInvalid === 'false' || ariaInvalid === undefined).toBe(true);

  });

  test('applies aria-required when required prop is true', () => {
    render(<Select options={options} required />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-required', 'true');
  });

  test('closes dropdown on outside click', async () => {
    render(
      <div>
        <Select options={options} placeholder="Test Select"/>
        <button>Outside Button</button>
      </div>
    );
    const selectButton = screen.getByRole('button', {name: /test select/i});
    fireEvent.click(selectButton); // Open dropdown
    expect(selectButton).toHaveAttribute('aria-expanded', 'true');

    // Click outside
    fireEvent.click(screen.getByText('Outside Button'));
    expect(selectButton).toHaveAttribute('aria-expanded', 'false');
  });

  // Keyboard navigation tests are more complex and might require more detailed setup
  // For example, testing arrow keys to navigate options and Enter to select.
  test('opens dropdown with Enter key', () => {
    render(<Select options={options} placeholder="Open me" />);
    const selectButton = screen.getByRole('button', { name: /open me/i });
    selectButton.focus();
    fireEvent.keyDown(selectButton, { keyCode: 13 }); // 13 is Enter
    expect(selectButton).toHaveAttribute('aria-expanded', 'true');
  });

  // Test for search functionality (if applicable, by checking if options are filtered)
  test('filters options when searching', async () => {
    render(<Select options={options} placeholder="Searchable" />);
    const selectButton = screen.getByRole('button', {name: /searchable/i});
    fireEvent.click(selectButton);

    const searchInput = await screen.findByPlaceholderText('Search');
    fireEvent.change(searchInput, { target: { value: 'Option 2' } });

    await waitFor(() => {
      expect(screen.queryByText('Option 1')).toBeNull();
      expect(screen.getByText('Option 2')).toBeInTheDocument();
      expect(screen.queryByText('Option 3')).toBeNull();
    });
  });

});
