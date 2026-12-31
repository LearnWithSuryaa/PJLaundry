function FullScreenSection({
    as: Element = 'section',
    id,
    fullHeight = false,
    className = '',
    children,
    ...props
}) {
    return (
        <Element
            id={id}
            className={`relative w-full isolation-auto ${fullHeight ? 'screen-section' : ''} ${className}`}
            {...props}
        >
            <div className="section-content relative z-10 w-full">{children}</div>
        </Element>
    );
}

export default FullScreenSection;
