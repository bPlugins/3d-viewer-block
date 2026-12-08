import './Notice.scss';

// Local copy of bpl-tools' Notice with only the statuses this block shows ('info' and 'warning').
const Notice = ({ className = 'mt10', status = 'info', children }) => <div className={`bPlNotice ${status} ${className}`}>
	<span>{children}</span>
</div>;
export default Notice;
