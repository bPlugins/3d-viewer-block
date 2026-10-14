export const tDViewerIcon = <svg xmlns='http://www.w3.org/2000/svg' className='bPlBlockIcon' viewBox='0 0 512 512'>
	<path d='M68.983,382.642l171.35,98.928a32.082,32.082,0,0,0,32,0l171.352-98.929a32.093,32.093,0,0,0,16-27.713V157.071a32.092,32.092,0,0,0-16-27.713L272.334,30.429a32.086,32.086,0,0,0-32,0L68.983,129.358a32.09,32.09,0,0,0-16,27.713V354.929A32.09,32.09,0,0,0,68.983,382.642ZM272.333,67.38l155.351,89.691V334.449L272.333,246.642ZM256.282,274.327l157.155,88.828-157.1,90.7L99.179,363.125ZM84.983,157.071,240.333,67.38v179.2L84.983,334.39Z' />
</svg>;

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

/** Small outline icons for the sidebar panel titles. */
export const panelIcons = {
	model: <svg viewBox='0 0 24 24' {...stroke}><path d='M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z' /><path d='M4 7.5 12 12l8-4.5M12 12v9' /></svg>,
	interaction: <svg viewBox='0 0 24 24' {...stroke}><path d='M8 13V5.5a1.5 1.5 0 0 1 3 0V11' /><path d='M11 10.5a1.5 1.5 0 0 1 3 0V12' /><path d='M14 11.5a1.5 1.5 0 0 1 3 0V13' /><path d='M17 12.5a1.5 1.5 0 0 1 3 0V17a5 5 0 0 1-5 5h-2.5a5 5 0 0 1-4-2L5 15.5a1.5 1.5 0 0 1 2.3-1.9L8 15' /></svg>,
	controls: <svg viewBox='0 0 24 24' {...stroke}><path d='M4 7h10M18 7h2M4 17h4M12 17h8' /><circle cx='16' cy='7' r='2' /><circle cx='10' cy='17' r='2' /></svg>,
	loading: <svg viewBox='0 0 24 24' {...stroke}><path d='M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M5.6 18.4l2.2-2.2M16.2 7.8l2.2-2.2' /></svg>,
	size: <svg viewBox='0 0 24 24' {...stroke}><rect x='3' y='3' width='18' height='18' rx='2' /><path d='M8 16V8h8' /><path d='m8 8 8 8' /></svg>,
	appearance: <svg viewBox='0 0 24 24' {...stroke}><path d='M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2v-1a2 2 0 0 1 2-2h1a4 4 0 0 0 4-4 9 9 0 0 0-9-9Z' /><circle cx='7.5' cy='11.5' r='1' /><circle cx='10.5' cy='7.5' r='1' /><circle cx='15.5' cy='7.5' r='1' /></svg>
};
