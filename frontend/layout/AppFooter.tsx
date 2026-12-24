const AppFooter = () => {
    return (
        <div className="layout-footer">
            © Copyright
            <span className="font-medium ml-2">Nitto Digital - {new Date().getFullYear()} </span>
        </div>
    );
};

export default AppFooter;
