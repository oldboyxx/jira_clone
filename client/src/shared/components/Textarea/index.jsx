import React, { forwardRef } from 'react';
import PropTypes from 'prop-types';
import TextareaAutoSize from 'react-textarea-autosize';

import { StyledTextarea } from './Styles';

const propTypes = {
  className: PropTypes.string,
  invalid: PropTypes.bool,
  required: PropTypes.bool, // For aria-required
  minRows: PropTypes.number,
  value: PropTypes.string,
  onChange: PropTypes.func,
  // Allow all other standard textarea attributes, including aria-label, aria-labelledby
};

const defaultProps = {
  className: undefined,
  invalid: false,
  required: false,
  minRows: 2,
  value: undefined,
  onChange: () => {},
};

const Textarea = forwardRef(({ className, invalid, required, onChange, ...textareaProps }, ref) => (
  <StyledTextarea className={className} invalid={invalid}>
    <TextareaAutoSize
      {...textareaProps}
      onChange={event => onChange(event.target.value, event)}
      inputRef={ref || undefined}
      aria-invalid={invalid || undefined} // Pass undefined if false to omit attr
      aria-required={required || undefined} // Pass undefined if false to omit attr
    />
  </StyledTextarea>
));

Textarea.propTypes = propTypes;
Textarea.defaultProps = defaultProps;

export default Textarea;
