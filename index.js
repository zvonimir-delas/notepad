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
        document.title = textarea.value.split('\n')[0];
    });

    // Clear all local storage (button)
    const clearAllLocalStorage = () => {
        if (!confirm('All notes from ALL TABS will be deleted. Are you sure?'))
            return;
        
        localStorage.clear();
        window.location.reload();
    };
    document.getElementById('clear-all').addEventListener('click', clearAllLocalStorage);
    
    const displayAllNotes = () => {
        const notes = Object.keys(localStorage);
        const notesListHtml = document.getElementById('notes-list');
        notesListHtml.innerHTML = '';
        
        notes.map(note => {
            const noteItem = document.createElement('li');
            aElement = document.createElement('a');
            aElement.href = `?guid=${note}`;
            aElement.innerHTML = note;
            noteItem.appendChild(aElement);
            notesListHtml.appendChild(noteItem);
        });
        
        notesListHtml.style.display = 'block';
        document.getElementById('clear-all').style.display = 'block';
    }

    document.getElementById('list-all').addEventListener('click', displayAllNotes);

    const deleteThisNote = () => {
        if (!confirm('This note will be deleted. Are you sure?'))
            return;
        
        localStorage.removeItem(guid);
        
        document.getElementById('root').innerHTML = 'Deleted. Thank you for playing.';
    }
    document.getElementById('delete-this').addEventListener('click', deleteThisNote);
};
