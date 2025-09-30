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

    // Add Option+Arrow up/down functionality to move lines
    textarea.addEventListener('keydown', (e) => {
        if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
            e.preventDefault();
            
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const text = textarea.value;
            const lines = text.split('\n');
            
            // Find which lines are selected
            let lineStart = 0;
            let startLineIndex = 0;
            let endLineIndex = 0;
            
            for (let i = 0; i < lines.length; i++) {
                const lineEnd = lineStart + lines[i].length;
                
                if (start >= lineStart && start <= lineEnd && startLineIndex === 0) {
                    startLineIndex = i;
                }
                if (end >= lineStart && end <= lineEnd) {
                    endLineIndex = i;
                }
                
                // +1 for the newline character
                lineStart = lineEnd + 1;
            }
            
            if (e.key === 'ArrowUp' && startLineIndex > 0) {
                // Move lines up
                const selectedLines = lines.slice(startLineIndex, endLineIndex + 1);
                const newLines = [
                    ...lines.slice(0, startLineIndex - 1),
                    ...selectedLines,
                    lines[startLineIndex - 1],
                    ...lines.slice(endLineIndex + 1)
                ];
                
                textarea.value = newLines.join('\n');
                
                // Restore selection
                const newStart = start - lines[startLineIndex - 1].length - 1;
                const newEnd = end - lines[startLineIndex - 1].length - 1;
                textarea.setSelectionRange(newStart, newEnd);
                
                // Save to localStorage
                localStorage.setItem(guid, textarea.value);
                document.title = textarea.value.split('\n')[0];
                
            } else if (e.key === 'ArrowDown' && endLineIndex < lines.length - 1) {
                // Move lines down
                const selectedLines = lines.slice(startLineIndex, endLineIndex + 1);
                const newLines = [
                    ...lines.slice(0, startLineIndex),
                    lines[endLineIndex + 1],
                    ...selectedLines,
                    ...lines.slice(endLineIndex + 2)
                ];
                
                textarea.value = newLines.join('\n');
                
                // Restore selection
                const newStart = start + lines[endLineIndex + 1].length + 1;
                const newEnd = end + lines[endLineIndex + 1].length + 1;
                textarea.setSelectionRange(newStart, newEnd);
                
                // Save to localStorage
                localStorage.setItem(guid, textarea.value);
                document.title = textarea.value.split('\n')[0];
            }
        }
    });
};
