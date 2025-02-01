window.onload = () => {
    // Get existing GUID or assign a new one
    const urlParams = new URLSearchParams(window.location.search);
    let guid = urlParams.get('guid');
    if (!guid) {
        guid = crypto.randomUUID();
        window.history.replaceState({}, '', `?guid=${guid}`);
    }

    // Get notepad content from local storage
    const notepadContent = localStorage.getItem(guid) || '';
    const textarea = document.getElementsByTagName('textarea')[0];
    textarea.value = notepadContent;
    textarea.focus();

    // Save notepad content to local storage
    textarea.addEventListener('input', () => {
        localStorage.setItem(guid, textarea.value);
    });

    // Clear all local storage (button)
    const clearAllLocalStorage = () => {
        localStorage.clear();
        textarea.value = '';
        textarea.focus();
    };
    document.getElementById('clear-all').addEventListener('click', clearAllLocalStorage);
};
