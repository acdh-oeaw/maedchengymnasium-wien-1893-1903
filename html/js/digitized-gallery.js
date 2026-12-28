(() => {
    const element = (id) => document.getElementById(id);
    const pageSize = 15;
    let images = [];
    let page = 0;

    function render() {
        const pages = Math.ceil(images.length / pageSize);
        element('gallery_page').textContent = pages ? `Page ${page + 1} / ${pages}` : 'No images';
        element('gallery_prev').disabled = page === 0;
        element('gallery_next').disabled = page >= pages - 1;
        const grid = element('gallery_grid');
        grid.replaceChildren();
        if (!images.length) {
            const message = document.createElement('p');
            message.textContent = 'No digitized objects are available.';
            grid.append(message);
            return;
        }

        images.slice(page * pageSize, (page + 1) * pageSize).forEach((row) => {
            const item = document.createElement('div');
            const image = document.createElement('img');
            image.src = row.thumbnail_url || row.image_url;
            image.alt = `${row.FirstName || ''} ${row.LastName || ''}`.trim() || 'Digitized object';
            image.loading = 'lazy';
            item.append(image);
            const caption = document.createElement('div');
            caption.textContent = row.digitized_object || 'Digitized object';
            item.append(caption);
            if (row.ID) {
                const pupil = document.createElement('a');
                pupil.href = `data.html?${new URLSearchParams({ person: row.ID })}`;
                pupil.textContent = 'View pupil';
                pupil.className = 'd-block';
                item.append(pupil);
            }
            if (row.image_url) {
                const original = document.createElement('a');
                original.href = row.image_url;
                original.target = '_blank';
                original.rel = 'noopener noreferrer';
                original.textContent = 'View original';
                item.append(original);
            }
            grid.append(item);
        });
    }

    element('gallery_prev').addEventListener('click', () => { page -= 1; render(); });
    element('gallery_next').addEventListener('click', () => { page += 1; render(); });
    fetch('data/explorer-master.json')
        .then((response) => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return response.json();
        })
        .then((data) => {
            if (!Array.isArray(data.records) || data.records.some((row) => !row || typeof row !== 'object' || Array.isArray(row))) {
                throw new Error('Expected a records array containing objects');
            }
            images = data.records.filter((row) => row.thumbnail_url || row.image_url);
            element('gallery-status').textContent = data.example
                ? 'Example data only; digitized objects are not included.'
                : `${images.length} digitized objects available.`;
            render();
        })
        .catch((error) => {
            element('gallery-status').textContent = `Unable to load digitized objects: ${error.message}`;
            element('gallery-status').className = 'alert alert-danger';
            console.error('Unable to load digitized objects:', error);
        });
})();
