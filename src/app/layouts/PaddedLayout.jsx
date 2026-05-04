function PaddedLayout({ children, className = "" }) {
    return (
        <div className={`px-4 py-6 max-w-7xl mx-auto ${className}`}>
            {children}
        </div>
    );
}

export default PaddedLayout;