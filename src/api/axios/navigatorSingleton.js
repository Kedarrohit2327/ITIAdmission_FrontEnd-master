let _navigate = null;

export const setNavigator = (navigateFn) => {
    _navigate = navigateFn;
};

export const navigateTo = (path, options = {}) => {
    if (_navigate) {
        _navigate(path, options);
    } else {
        window.location.href = path;
    }
};