(() => {
    const columns = [
        'Organization', 'digitized_object', 'Year', 'class', 'ID', 'FirstName',
        'LastName', 'Name_Variants', 'DateOfBirth', 'TGN_LocationOfBirth',
        'LocationOfBirth', 'Religion', 'Profession', 'AcademicFamily', 'Sector'
    ];
    const element = (id) => document.getElementById(id);
    const nameSearch = element('name_search');
    const yearFrom = element('year_from');
    const yearTo = element('year_to');
    const status = element('data-status');
    const map = L.map('explorer-map').setView([48.2082, 16.3738], 12);
    const base = L.tileLayer('https://mapsneu.wien.gv.at/basemap/bmapgrau/normal/google3857/{z}/{y}/{x}.png', {
        maxZoom: 19,
        attribution: 'Datenquelle: <a href="https://www.basemap.at">basemap.at</a>'
    }).addTo(map);
    const historical = L.tileLayer.wms('https://data.wien.gv.at/daten/wms', {
        layers: 'GENLPLAN1904OGD',
        format: 'image/png',
        transparent: true,
        opacity: 0.5,
        attribution: 'Stadt Wien – Generalstadtplan 1904'
    }).addTo(map);
    L.control.layers({ 'Basemap': base }, { 'Vienna 1904': historical }).addTo(map);
    const markers = L.layerGroup().addTo(map);
    const religionColors = {
        catholic: '#0c2d69',
        jewish: '#c03728',
        protestant: '#919c4c',
        orthodox: '#6495ed',
        none: '#fd8f24'
    };
    const legend = L.control({ position: 'bottomleft' });
    legend.onAdd = () => {
        const container = L.DomUtil.create('div', 'explorer-map-legend');
        Object.entries(religionColors).forEach(([religion, color]) => {
            const label = document.createElement('span');
            const swatch = document.createElement('span');
            swatch.className = 'explorer-map-swatch';
            swatch.style.backgroundColor = color;
            label.append(swatch, document.createTextNode(religion));
            container.append(label);
        });
        return container;
    };
    legend.addTo(map);
    let records = [];
    let selectedId = new URLSearchParams(window.location.search).get('person');
    if (selectedId) nameSearch.value = '';

    function coordinate(value, limit) {
        if (value === undefined || value === null || String(value).trim() === '') return null;
        const number = Number(value);
        return Number.isFinite(number) && Math.abs(number) <= limit ? number : null;
    }

    function selectPerson(id) {
        selectedId = id;
        nameSearch.value = '';
        table.draw();
    }

    const table = new DataTable('#explorer-table', {
        data: [],
        columns: columns.map((key) => ({
            data: key,
            defaultContent: '',
            render: DataTable.render.text()
        })),
        scrollX: true,
        pageLength: 10,
        layout: { topStart: null, topEnd: 'search', bottomStart: 'info', bottomEnd: 'paging' }
    });

    DataTable.ext.search.push((settings, _data, _index, row) => {
        if (settings !== table.settings()[0]) return true;
        const name = `${row.FirstName || ''} ${row.LastName || ''}`.toLocaleLowerCase();
        const query = nameSearch.value.trim().toLocaleLowerCase();
        const year = Number.parseInt(row.Year, 10);
        return name.includes(query) && (!selectedId || row.ID === selectedId) &&
            Number.isFinite(year) && year >= Number(yearFrom.value) && year <= Number(yearTo.value);
    });

    function appliedRows() {
        return table.rows({ search: 'applied' }).data().toArray();
    }

    function updateMap(rows) {
        markers.clearLayers();
        let count = 0;
        rows.forEach((row) => {
            const lat = coordinate(row.latitude, 90);
            const lon = coordinate(row.longitude, 180);
            if (lat === null || lon === null) return;
            count += 1;
            const popup = document.createElement('div');
            const label = document.createElement('p');
            label.textContent = `${row.FirstName || ''} ${row.LastName || ''} ${row.Year || ''}`.trim();
            popup.append(label);
            if (row.ID) {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'btn btn-sm btn-outline-primary';
                button.textContent = 'Select pupil';
                button.addEventListener('click', () => selectPerson(row.ID));
                popup.append(button);
            }
            const color = religionColors[String(row.Religion || '').toLowerCase()] || '#666';
            L.circleMarker([lat, lon], { radius: 7, color, fillOpacity: 0.8 }).bindPopup(popup).addTo(markers);
        });
        element('map-status').textContent = count
            ? `${count} ${count === 1 ? 'record' : 'records'} with mapped addresses.`
            : 'No mapped addresses for the current selection.';
    }

    function refresh() {
        const rows = appliedRows();
        updateMap(rows);
        element('selection-status').textContent = selectedId
            ? `Selected pupil: ${selectedId}. Reset filters to show all pupils.`
            : '';
    }

    function download(filename, contents, type) {
        const url = URL.createObjectURL(new Blob([contents], { type }));
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function csv(rows, keys) {
        return [keys, ...rows.map((row) => keys.map((key) => row[key] ?? ''))]
            .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
            .join('\r\n');
    }

    function filterChanged(event) {
        if (event.target === nameSearch) selectedId = null;
        if (Number(yearFrom.value) > Number(yearTo.value)) {
            if (event.target === yearFrom) yearTo.value = yearFrom.value;
            else yearFrom.value = yearTo.value;
        }
        element('year_from_value').value = yearFrom.value;
        element('year_to_value').value = yearTo.value;
        table.draw();
    }

    [nameSearch, yearFrom, yearTo].forEach((input) => input.addEventListener('input', filterChanged));
    table.on('draw', refresh);
    table.on('click', 'tbody tr', (event) => {
        const row = table.row(event.currentTarget).data();
        if (row && row.ID) selectPerson(row.ID);
    });
    element('reset_filters').addEventListener('click', () => {
        nameSearch.value = '';
        yearFrom.value = '1893';
        yearTo.value = '1903';
        element('year_from_value').value = yearFrom.value;
        element('year_to_value').value = yearTo.value;
        selectedId = null;
        table.search('').draw();
    });
    element('download_filtered').addEventListener('click', () => download('filtered-table.csv', csv(appliedRows(), columns), 'text/csv;charset=utf-8'));
    element('download_all').addEventListener('click', () => {
        const keys = [...new Set(records.flatMap((row) => Object.keys(row)))];
        download('dataset.csv', csv(records, keys), 'text/csv;charset=utf-8');
    });
    element('download_citation').addEventListener('click', () => download('citation.txt',
        'Ruth Pfosser (2025). Data Explorer: Mädchengymnasium Wien [1893–1903]. https://osf.io/7dva6/\r\n',
        'text/plain;charset=utf-8'));
    element('expand_table').addEventListener('click', (event) => {
        const expanded = event.currentTarget.parentElement.classList.toggle('explorer-table-expanded');
        event.currentTarget.setAttribute('aria-pressed', String(expanded));
        event.currentTarget.lastChild.textContent = expanded ? ' Close Expanded Table' : ' Expand Table';
        table.columns.adjust();
    });

    fetch('data/explorer-master.json')
        .then((response) => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return response.json();
        })
        .then((data) => {
            if (!Array.isArray(data.records) || data.records.some((row) => !row || typeof row !== 'object' || Array.isArray(row))) {
                throw new Error('Expected a records array containing objects');
            }
            records = data.records;
            status.textContent = data.example
                ? 'Example data only: three records from the supplied reference table. Addresses and digitized objects are not included.'
                : `${records.length} records loaded.`;
            status.className = data.example ? 'alert alert-warning' : 'alert alert-info';
            table.rows.add(records).draw();
            element('download_filtered').disabled = false;
            element('download_all').disabled = false;
        })
        .catch((error) => {
            status.className = 'alert alert-danger';
            status.textContent = `Unable to load explorer data: ${error.message}`;
            console.error('Unable to load explorer data:', error);
            refresh();
        });
})();
