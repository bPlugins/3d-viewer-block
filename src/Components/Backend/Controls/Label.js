// Local copy of bpl-tools' Label.
const Label = ({ className = 'mt20 mb5', htmlFor, children }) => <label className={`bPlLabel ${className}`} htmlFor={htmlFor}>{children}</label>;
export default Label;
