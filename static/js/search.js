// Search the locally generated index; no external search service is used.
(() => {
    const query = document.querySelector('#query');
    const results = document.querySelector('#results');
    const count = document.querySelector('#count');
    const items = JSON.parse(document.querySelector('#search-data').textContent);

    function normalize(text) {
        return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    }

    function updateResults() {
        results.replaceChildren();
        const words = normalize(query.value).trim().split(/\s+/).filter(Boolean);
        if (!words.length) {
            count.textContent = 'Enter keywords to search.';
            return;
        }
        const matches = items.filter(item => words.every(word =>
            normalize([item.title, item.text, item.description, item.section].join(' ')).includes(word)
        ));
        count.textContent = `${matches.length} result(s)`;
        for (const item of matches) {
            const link = document.createElement('a');
            const heading = document.createElement('h2');
            const description = document.createElement('p');
            const card = document.createElement('article');
            card.className = 'panel';
            link.href = item.url;
            link.textContent = item.title;
            heading.append(link);
            description.textContent = item.description;
            card.append(heading, description);
            results.append(card);
        }
    }
    query.addEventListener('input', updateResults);
    updateResults();
})();
