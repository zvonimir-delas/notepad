window.onload = () => {
    const META_KEY = '__notepad_meta__';

    const getMetadata = () => {
        try {
            const raw = localStorage.getItem(META_KEY);
            const parsed = raw ? JSON.parse(raw) : {};
            return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
        } catch {
            return {};
        }
    };

    const saveMetadata = (meta) => {
        localStorage.setItem(META_KEY, JSON.stringify(meta));
    };

    const saveNote = (noteGuid, content) => {
        const isNewNote = localStorage.getItem(noteGuid) === null;
        localStorage.setItem(noteGuid, content);

        if (isNewNote) {
            const meta = getMetadata();
            if (typeof meta[noteGuid]?.createdAt !== 'number') {
                meta[noteGuid] = { ...meta[noteGuid], createdAt: Date.now() };
                saveMetadata(meta);
            }
        }
    };

    const formatCreatedAt = (timestamp) => {
        if (typeof timestamp !== 'number' || Number.isNaN(timestamp)) {
            return '[Unknown date]';
        }
        return new Date(timestamp).toLocaleString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Get existing GUID or assign a new one
    const urlParams = new URLSearchParams(window.location.search);
    let guid = urlParams.get('guid');
    if (!guid || guid === META_KEY) {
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
        saveNote(guid, textarea.value);
        document.title = textarea.value.split('\n')[0];
    });

    // On page load, set the document title to the first line of the note
    document.title = notepadContent.split('\n')[0] || 'New Note';

    // Clear all local storage (button)
    const clearAllLocalStorage = () => {
        if (!confirm('All notes from ALL TABS will be deleted. Are you sure?'))
            return;

        localStorage.clear();
        window.location.reload();
    };
    document.getElementById('clear-all').addEventListener('click', clearAllLocalStorage);

    const displayAllNotes = () => {
        const meta = getMetadata();
        const notes = Object.keys(localStorage).filter(key => key !== META_KEY);
        notes.sort((a, b) => {
            const timeA = meta[a]?.createdAt;
            const timeB = meta[b]?.createdAt;
            const hasA = typeof timeA === 'number' && !Number.isNaN(timeA);
            const hasB = typeof timeB === 'number' && !Number.isNaN(timeB);

            if (hasA && hasB) return timeB - timeA;
            if (hasA) return -1;
            if (hasB) return 1;
            return 0;
        });

        const notesListHtml = document.getElementById('notes-list');
        notesListHtml.innerHTML = '';

        notes.forEach(note => {
            const noteItem = document.createElement('li');
            const aElement = document.createElement('a');
            aElement.href = `?guid=${note}`;
            
            const noteContent = localStorage.getItem(note) || '';
            const firstWords = noteContent.slice(0, 15).replace(/\n/g, ' ');
            const preview = firstWords ? `${firstWords}...` : '[Empty note]';
            const createdLabel = formatCreatedAt(meta[note]?.createdAt);
            
            aElement.textContent = `${createdLabel} - ${note} - ${preview}`;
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

        const meta = getMetadata();
        if (guid in meta) {
            delete meta[guid];
            saveMetadata(meta);
        }

        document.getElementById('root').innerHTML = 'Deleted. Thank you for playing.';
    }
    document.getElementById('delete-this').addEventListener('click', deleteThisNote);

    // Option+Arrow up/down to move lines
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
                saveNote(guid, textarea.value);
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
                saveNote(guid, textarea.value);
                document.title = textarea.value.split('\n')[0];
            }
        }
    });

    // Ctrl+C and Ctrl+X (Windows/Linux) or Cmd+C and Cmd+X (macOS)
    textarea.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'x')) {
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;

            // Only apply custom behavior if no text is selected (cursor is just positioned)
            if (start !== end)
                return;

            e.preventDefault();

            const text = textarea.value;
            const lines = text.split('\n');

            // Find which line the cursor is on
            let lineStart = 0;
            let currentLineIndex = 0;

            for (let i = 0; i < lines.length; i++) {
                const lineEnd = lineStart + lines[i].length;

                if (start >= lineStart && start <= lineEnd) {
                    currentLineIndex = i;
                    break;
                }

                // +1 for the newline character
                lineStart = lineEnd + 1;
            }

            const currentLine = lines[currentLineIndex];

            if (e.key === 'c') {
                // Copy current line to clipboard
                navigator.clipboard.writeText(currentLine + '\n').catch(err => {
                    console.error('Failed to copy to clipboard:', err);
                });

            } else if (e.key === 'x') {
                // Cut current line (copy to clipboard and remove from text)
                navigator.clipboard.writeText(currentLine + '\n').catch(err => {
                    console.error('Failed to copy to clipboard:', err);
                });

                // Remove the current line
                const newLines = [
                    ...lines.slice(0, currentLineIndex),
                    ...lines.slice(currentLineIndex + 1)
                ];

                textarea.value = newLines.join('\n');

                // Position cursor at the beginning of the same line position
                let newCursorPosition = 0;
                
                // Calculate position: sum of lengths of all lines before the current position
                for (let i = 0; i < currentLineIndex && i < newLines.length; i++) {
                    newCursorPosition += newLines[i].length + 1; // +1 for newline
                }
                
                // If we cut the last line and there are still lines, position at start of last line
                if (currentLineIndex >= newLines.length && newLines.length > 0) {
                    newCursorPosition = textarea.value.length - newLines[newLines.length - 1].length;
                }
                
                // Ensure position is within bounds
                newCursorPosition = Math.min(newCursorPosition, textarea.value.length);

                textarea.setSelectionRange(newCursorPosition, newCursorPosition);

                // Save to localStorage
                saveNote(guid, textarea.value);
                document.title = textarea.value.split('\n')[0];
            }
        }
    });
};
