import React, { forwardRef } from 'react';
import PropTypes from 'prop-types';

import { StyledInput, InputElement, StyledIcon } from './Styles';

const propTypes = {
  className: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  icon: PropTypes.string,
  invalid: PropTypes.bool,
  required: PropTypes.bool, // For aria-required
  filter: PropTypes.instanceOf(RegExp),
  onChange: PropTypes.func,
  // Allow all other standard input attributes, including aria-label, aria-labelledby
};

const defaultProps = {
  className: undefined,
  value: undefined,
  icon: undefined,
  invalid: false,
  required: false,
  filter: undefined,
  onChange: () => {},
};

const Input = forwardRef(({ icon, className, filter, onChange, invalid, required, ...inputProps }, ref) => {
  const handleChange = event => {
    if (!filter || filter.test(event.target.value)) {
      onChange(event.target.value, event);
    }
  };

  return (
    <StyledInput className={className}>
      {icon && <StyledIcon type={icon} size={15} />}
      <InputElement
        {...inputProps}
        onChange={handleChange}
        hasIcon={!!icon}
        ref={ref}
        aria-invalid={invalid || undefined} // Pass undefined if false to omit attr
        aria-required={required || undefined} // Pass undefined if false to omit attr
      />
    </StyledInput>
  );
});

Input.propTypes = propTypes;
Input.defaultProps = defaultProps;

export default Input;
