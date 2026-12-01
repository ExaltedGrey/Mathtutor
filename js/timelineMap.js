import {
  MAP_CHAPTERS,
  LANE_META,
  PEOPLE,
  formatYear,
  getAliveInYear,
  getContemporariesOf,
} from './people.js';

/**
 * Packs intervals onto minimum non-overlapping horizontal sub-rows for the Wide Chart view.
 */
function packIntoRows(items, minGapYears = 0.25) {
  const sorted = [...items].sort((a, b) => a.start - b.start || b.end - a.end);
  const rows = [];

  for (const item of sorted) {
    let placed = false;
    for (const row of rows) {
      const last = row[row.length - 1];
      if (item.start >= last.end + minGapYears) {
        row.push(item);
        placed = true;
        break;
      }
    }
    if (!placed) {
      rows.push([item]);
    }
  }
  return rows;
}

export class TimelineMapController {
  constructor({ onJumpTo3D }) {
    this.onJumpTo3D = onJumpTo3D;
    this.activeChapterId = 'divided';
    this.activeYear = -746;
    this.selectedPersonId = null;
    this.activeLaneFilter = 'all';
    // Default to the zero-truncation Vertical Visual List on mobile/tablet, Wide Chart on desktop
    this.layoutMode = window.innerWidth <= 900 ? 'list' : 'chart';

    this.dom = {
      root: document.getElementById('map-view'),
      chapterTabs: document.getElementById('map-chapter-tabs'),
      searchInput: document.getElementById('map-search-input'),
      searchResults: document.getElementById('map-search-results'),
      chapterNote: document.getElementById('map-chapter-note'),
      chapterRefLink: document.getElementById('map-chapter-ref'),
      yearSlider: document.getElementById('map-year-slider'),
      yearReadout: document.getElementById('map-year-readout'),
      markerPills: document.getElementById('map-marker-pills'),
      inspector: document.getElementById('map-inspector'),
      laneFilters: document.getElementById('map-lane-filters'),
      btnList: document.getElementById('btn-map-list'),
      btnChart: document.getElementById('btn-map-chart'),
      visualList: document.getElementById('map-visual-list'),
      chartScroll: document.getElementById('map-chart-scroll'),
      chartCanvas: document.getElementById('map-chart-canvas'),
    };

    this.init();
  }

  init() {
    this.renderChapterTabs();
    this.bindEvents();
    this.applyLayoutMode(this.layoutMode, false);
    this.selectChapter(this.activeChapterId, this.activeYear);
  }

  get chapter() {
    return MAP_CHAPTERS.find((c) => c.id === this.activeChapterId) || MAP_CHAPTERS[0];
  }

  get chapterPeople() {
    const ch = this.chapter;
    return PEOPLE.filter(
      (p) => ch.lanes.includes(p.lane) && p.end >= ch.startYear && p.start <= ch.endYear
    );
  }

  renderChapterTabs() {
    this.dom.chapterTabs.innerHTML = '';
    MAP_CHAPTERS.forEach((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'map-tab-btn';
      btn.dataset.chapter = ch.id;
      btn.textContent = ch.label;
      btn.addEventListener('click', () => {
        this.selectedPersonId = null;
        this.activeLaneFilter = 'all';
        this.selectChapter(ch.id, ch.defaultYear);
      });
      this.dom.chapterTabs.appendChild(btn);
    });
  }

  bindEvents() {
    // Year scrubber slider
    this.dom.yearSlider.addEventListener('input', (e) => {
      this.selectedPersonId = null;
      this.setYear(Number(e.target.value), false);
    });

    // Layout mode switcher (Timeline List vs Wide Chart)
    this.dom.btnList.addEventListener('click', () => this.applyLayoutMode('list', true));
    this.dom.btnChart.addEventListener('click', () => this.applyLayoutMode('chart', true));

    // Search input across all biblical figures
    this.dom.searchInput.addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      if (!q) {
        this.dom.searchResults.hidden = true;
        this.dom.searchResults.innerHTML = '';
        return;
      }

      const matches = PEOPLE.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.role.toLowerCase().includes(q) ||
          p.scriptures.toLowerCase().includes(q)
      ).slice(0, 8);

      if (matches.length === 0) {
        this.dom.searchResults.innerHTML = `<div class="search-empty">No matching figure found</div>`;
        this.dom.searchResults.hidden = false;
        return;
      }

      this.dom.searchResults.innerHTML = matches
        .map(
          (p) => `
          <button type="button" class="search-result-btn" data-person-id="${p.id}">
            <span class="sr-name">${p.name}</span>
            <span class="sr-meta">${p.role} · ${p.spanText}</span>
          </button>
        `
        )
        .join('');
      this.dom.searchResults.hidden = false;

      this.dom.searchResults.querySelectorAll('.search-result-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.focusPerson(btn.dataset.personId);
          this.dom.searchInput.value = '';
          this.dom.searchResults.hidden = true;
        });
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.map-search-wrap')) {
        this.dom.searchResults.hidden = true;
      }
    });
  }

  applyLayoutMode(mode, reRender = true) {
    this.layoutMode = mode;
    const isList = mode === 'list';

    this.dom.btnList.classList.toggle('active', isList);
    this.dom.btnList.setAttribute('aria-pressed', String(isList));
    this.dom.btnChart.classList.toggle('active', !isList);
    this.dom.btnChart.setAttribute('aria-pressed', String(!isList));

    this.dom.visualList.hidden = !isList;
    this.dom.chartScroll.hidden = isList;

    if (reRender) {
      if (isList) {
        this.renderVisualList();
      } else {
        this.renderWideChart();
      }
      this.updateHighlightsAndInspector(!isList);
    }
  }

  selectChapter(chapterId, targetYear = null, keepSelection = false) {
    this.activeChapterId = chapterId;
    const ch = this.chapter;
    if (!keepSelection) this.selectedPersonId = null;

    if (this.activeLaneFilter !== 'all' && !ch.lanes.includes(this.activeLaneFilter)) {
      this.activeLaneFilter = 'all';
    }

    this.dom.chapterTabs.querySelectorAll('.map-tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.chapter === chapterId);
    });

    this.dom.chapterNote.textContent = ch.note;
    this.dom.chapterRefLink.textContent = ch.refTitle;
    this.dom.chapterRefLink.href = ch.refUrl;

    this.dom.yearSlider.min = String(ch.startYear);
    this.dom.yearSlider.max = String(ch.endYear);
    this.dom.yearSlider.step = String(ch.step || 1);

    const clampedYear = Math.max(
      ch.startYear,
      Math.min(ch.endYear, targetYear ?? ch.defaultYear)
    );
    this.activeYear = clampedYear;
    this.dom.yearSlider.value = String(clampedYear);

    // Quick Marker Jump Pills
    this.dom.markerPills.innerHTML = ch.markers
      .map(
        (m) => `
        <button type="button" class="marker-pill" data-year="${m.year}">${m.label}</button>
      `
      )
      .join('');

    this.dom.markerPills.querySelectorAll('.marker-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedPersonId = null;
        this.setYear(Number(btn.dataset.year), true);
      });
    });

    this.renderLaneFilters();
    this.renderVisualList();
    this.renderWideChart();
    this.updateHighlightsAndInspector(true);
  }

  renderLaneFilters() {
    const ch = this.chapter;
    const people = this.chapterPeople;

    const pills = [
      { id: 'all', label: `All (${people.length})`, color: null },
      ...ch.lanes.map((laneId) => {
        const meta = LANE_META[laneId];
        const cnt = people.filter((p) => p.lane === laneId).length;
        const shortLabel = meta.label
          .replace(' & Early Leaders', '')
          .replace(' & Saviors of Israel', '')
          .replace('Kings of ', '')
          .replace(' & Spokesmen', '');
        return { id: laneId, label: `${shortLabel} (${cnt})`, color: meta.color };
      }),
    ];

    this.dom.laneFilters.innerHTML = pills
      .map(
        (pill) => `
        <button
          type="button"
          class="lane-filter-btn ${this.activeLaneFilter === pill.id ? 'active' : ''}"
          data-lane-filter="${pill.id}"
        >
          ${pill.color ? `<span class="era-dot" style="background:${pill.color}"></span>` : ''}
          <span>${pill.label}</span>
        </button>
      `
      )
      .join('');

    this.dom.laneFilters.querySelectorAll('.lane-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeLaneFilter = btn.dataset.laneFilter;
        this.renderLaneFilters();
        this.renderVisualList();
        this.renderWideChart();
        this.updateHighlightsAndInspector(false);
      });
    });
  }

  focusPerson(personId) {
    const person = PEOPLE.find((p) => p.id === personId);
    if (!person) return;

    let targetChapter = MAP_CHAPTERS.find(
      (c) =>
        c.lanes.includes(person.lane) &&
        person.start >= c.startYear - 30 &&
        person.end <= c.endYear + 30
    );
    if (!targetChapter) {
      targetChapter = MAP_CHAPTERS.find(
        (c) => c.lanes.includes(person.lane) && person.end >= c.startYear && person.start <= c.endYear
      );
    }

    const midYear = Math.round((person.start + person.end) / 2);
    this.selectedPersonId = person.id;

    if (targetChapter && targetChapter.id !== this.activeChapterId) {
      this.activeLaneFilter = 'all';
      this.selectChapter(targetChapter.id, midYear, true);
    } else {
      if (this.activeLaneFilter !== 'all' && this.activeLaneFilter !== person.lane) {
        this.activeLaneFilter = 'all';
        this.renderLaneFilters();
        this.renderVisualList();
        this.renderWideChart();
      }
      this.activeYear = Math.max(this.chapter.startYear, Math.min(this.chapter.endYear, midYear));
      this.dom.yearSlider.value = String(this.activeYear);
      this.updateHighlightsAndInspector(true);
    }

    // Bring inspector into comfortable view on mobile when tapping a person
    if (window.innerWidth <= 860 && this.dom.root) {
      this.dom.root.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  setYear(year, scrollToYear = false) {
    const ch = this.chapter;
    this.activeYear = Math.max(ch.startYear, Math.min(ch.endYear, year));
    this.dom.yearSlider.value = String(this.activeYear);
    this.updateHighlightsAndInspector(scrollToYear);
  }

  yearToPct(year) {
    const ch = this.chapter;
    const span = ch.endYear - ch.startYear;
    return Math.max(0, Math.min(100, ((year - ch.startYear) / span) * 100));
  }

  /* ========================================================================
     MODE A: Mobile-First Zero-Truncation Chronological Visual Overlap List
     ======================================================================== */
  renderVisualList() {
    const ch = this.chapter;
    let people = this.chapterPeople;
    if (this.activeLaneFilter !== 'all') {
      people = people.filter((p) => p.lane === this.activeLaneFilter);
    }

    // Sort chronologically (earliest start first; longer spans first on ties)
    const sorted = [...people].sort((a, b) => a.start - b.start || b.end - a.end);

    const midYear = Math.round((ch.startYear + ch.endYear) / 2);

    const rowsHtml = sorted
      .map((p) => {
        const lane = LANE_META[p.lane];
        const left = this.yearToPct(Math.max(p.start, ch.startYear));
        const right = this.yearToPct(Math.min(p.end, ch.endYear));
        const rawWidth = right - left;
        const width = Math.max(rawWidth, 1.8);
        const ratingClass = p.rating ? `rating-${p.rating}` : '';
        const shortRole = p.role.split('·')[0].trim();

        return `
          <button
            type="button"
            class="vlist-row ${ratingClass}"
            data-person-id="${p.id}"
            style="--lane-color:${lane.color};"
          >
            <div class="vlist-row-top">
              <div class="vlist-identity">
                <span class="vlist-rating-dot" aria-hidden="true"></span>
                <span class="vlist-name">${p.name}</span>
                <span class="vlist-role-pill">${shortRole}</span>
              </div>
              <span class="vlist-dates">${p.spanText.split('(')[0].trim()}</span>
            </div>

            <div class="vlist-track" aria-hidden="true">
              <span class="vlist-overlap-band"></span>
              <span
                class="vlist-bar ${rawWidth < 1.5 ? 'is-point' : ''}"
                style="left:${left}%; width:${width}%;"
              ></span>
              <span class="vlist-year-needle"></span>
            </div>
          </button>
        `;
      })
      .join('');

    this.dom.visualList.innerHTML = `
      <div class="vlist-scale-header" aria-hidden="true">
        <span>${formatYear(ch.startYear)}</span>
        <span>${formatYear(midYear)}</span>
        <span>${formatYear(ch.endYear)}</span>
      </div>
      <div class="vlist-rows">${rowsHtml}</div>
    `;

    this.dom.visualList.querySelectorAll('.vlist-row').forEach((row) => {
      row.addEventListener('click', () => {
        const pid = row.dataset.personId;
        if (this.selectedPersonId === pid) {
          this.selectedPersonId = null;
          this.updateHighlightsAndInspector(false);
        } else {
          this.focusPerson(pid);
        }
      });
    });
  }

  /* ========================================================================
     MODE B: Wide Desktop Synchronized Swimlane Chart (with Sticky Labels!)
     ======================================================================== */
  renderWideChart() {
    const ch = this.chapter;
    const people = this.chapterPeople;
    const span = ch.endYear - ch.startYear;

    const canvasMinWidth =
      ch.id === 'divided' ? 1950 : ch.id === 'judges' ? 1450 : ch.id === 'exile' ? 1250 : 1150;
    this.dom.chartCanvas.style.minWidth = `${canvasMinWidth}px`;

    const tickStep = span > 1500 ? 500 : span > 420 ? 100 : span > 250 ? 25 : 20;
    const firstTick = Math.ceil(ch.startYear / tickStep) * tickStep;
    const ticks = [];
    for (let y = firstTick; y <= ch.endYear; y += tickStep) {
      ticks.push(y);
    }

    let html = `
      <div class="map-axis-row">
        ${ticks
          .map(
            (y) => `
            <span class="map-axis-tick" style="left:${this.yearToPct(y)}%">
              ${Math.abs(y)}
            </span>
          `
          )
          .join('')}
        ${ch.markers
          .map(
            (m) => `
            <span class="map-marker-guide" style="left:${this.yearToPct(m.year)}%" title="${m.label}"></span>
          `
          )
          .join('')}
      </div>
      <div class="map-cursor-line" id="map-cursor-line">
        <span class="map-cursor-badge" id="map-cursor-badge"></span>
      </div>
    `;

    const visibleLanes =
      this.activeLaneFilter === 'all' ? ch.lanes : ch.lanes.filter((l) => l === this.activeLaneFilter);

    visibleLanes.forEach((laneId) => {
      const meta = LANE_META[laneId];
      const lanePeople = people.filter((p) => p.lane === laneId);
      if (lanePeople.length === 0) return;

      const minGapYears =
        laneId === 'judah_king' || laneId === 'israel_king'
          ? 12
          : laneId === 'judge'
            ? 14
            : laneId === 'prophet'
              ? 18
              : 0.5;
      const rows =
        laneId === 'patriarch'
          ? lanePeople.map((p) => [p])
          : packIntoRows(lanePeople, minGapYears);

      html += `
        <div class="swimlane" data-lane="${laneId}">
          <div class="swimlane-header">
            <span class="swimlane-dot" style="background:${meta.color}"></span>
            <span class="swimlane-title">${meta.label}</span>
            <span class="swimlane-count">${lanePeople.length}</span>
          </div>
          <div class="swimlane-tracks">
            ${rows
              .map(
                (row) => `
                <div class="swimlane-row">
                  ${row
                    .map((p) => {
                      const left = this.yearToPct(Math.max(p.start, ch.startYear));
                      const right = this.yearToPct(Math.min(p.end, ch.endYear));
                      const width = Math.max(right - left, 4.2);
                      const ratingClass = p.rating ? `rating-${p.rating}` : '';
                      return `
                        <button
                          type="button"
                          class="person-bar ${ratingClass}"
                          data-person-id="${p.id}"
                          style="left:${left}%; width:${width}%; --lane-color:${meta.color};"
                          title="${p.name} (${p.spanText})"
                        >
                          <span class="bar-sticky-inner">
                            <span class="bar-dot" aria-hidden="true"></span>
                            <span class="bar-label">${p.name}</span>
                          </span>
                        </button>
                      `;
                    })
                    .join('')}
                </div>
              `
              )
              .join('')}
          </div>
        </div>
      `;
    });

    this.dom.chartCanvas.innerHTML = html;

    this.dom.chartCanvas.querySelectorAll('.person-bar').forEach((bar) => {
      bar.addEventListener('click', (e) => {
        e.stopPropagation();
        const pid = bar.dataset.personId;
        if (this.selectedPersonId === pid) {
          this.selectedPersonId = null;
          this.updateHighlightsAndInspector(false);
        } else {
          this.focusPerson(pid);
        }
      });
    });

    this.dom.chartCanvas.onclick = (e) => {
      if (e.target.closest('.person-bar')) return;
      const rect = this.dom.chartCanvas.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const clickedYear = Math.round(ch.startYear + ratio * (ch.endYear - ch.startYear));
      this.selectedPersonId = null;
      this.setYear(clickedYear, false);
    };
  }

  /* ========================================================================
     Synchronized Highlights (Both List & Wide Chart) + Live Inspector
     ======================================================================== */
  updateHighlightsAndInspector(scrollWideChart = false) {
    const ch = this.chapter;
    const pct = this.yearToPct(this.activeYear);

    this.dom.yearReadout.textContent = formatYear(this.activeYear);

    const selectedPerson = this.selectedPersonId
      ? PEOPLE.find((p) => p.id === this.selectedPersonId)
      : null;

    const activeIds = new Set();
    if (selectedPerson) {
      activeIds.add(selectedPerson.id);
      getContemporariesOf(selectedPerson).forEach((c) => activeIds.add(c.person.id));
    } else {
      getAliveInYear(this.activeYear, ch.lanes).forEach((p) => activeIds.add(p.id));
    }

    // 1. Update Visual List rows, Year Needle & Selected Person Overlap Band
    const bandLeft = selectedPerson ? this.yearToPct(Math.max(selectedPerson.start, ch.startYear)) : 0;
    const bandRight = selectedPerson ? this.yearToPct(Math.min(selectedPerson.end, ch.endYear)) : 0;
    const bandWidth = Math.max(bandRight - bandLeft, 1.2);

    this.dom.visualList.querySelectorAll('.vlist-row').forEach((row) => {
      const pid = row.dataset.personId;
      const isSelected = Boolean(selectedPerson && pid === selectedPerson.id);
      const isActive = activeIds.has(pid);

      row.classList.toggle('is-selected', isSelected);
      row.classList.toggle('is-highlighted', isActive && !isSelected);
      row.classList.toggle('is-dimmed', !isActive);

      const needle = row.querySelector('.vlist-year-needle');
      if (needle) needle.style.left = `${pct}%`;

      const band = row.querySelector('.vlist-overlap-band');
      if (band) {
        if (selectedPerson) {
          band.style.display = 'block';
          band.style.left = `${bandLeft}%`;
          band.style.width = `${bandWidth}%`;
        } else {
          band.style.display = 'none';
        }
      }
    });

    // 2. Update Wide Chart Cursor Line & Bars
    const cursorLine = document.getElementById('map-cursor-line');
    const cursorBadge = document.getElementById('map-cursor-badge');
    if (cursorLine) cursorLine.style.left = `${pct}%`;
    if (cursorBadge) cursorBadge.textContent = formatYear(this.activeYear);

    if (scrollWideChart && this.layoutMode === 'chart' && this.dom.chartScroll) {
      const canvasW = this.dom.chartCanvas.scrollWidth;
      const viewW = this.dom.chartScroll.clientWidth;
      const targetX = (pct / 100) * canvasW - viewW * 0.45;
      this.dom.chartScroll.scrollTo({
        left: Math.max(0, targetX),
        behavior: 'smooth',
      });
    }

    this.dom.chartCanvas.querySelectorAll('.person-bar').forEach((bar) => {
      const pid = bar.dataset.personId;
      const isSelected = Boolean(selectedPerson && pid === selectedPerson.id);
      const isActive = activeIds.has(pid);
      bar.classList.toggle('is-selected', isSelected);
      bar.classList.toggle('is-highlighted', isActive && !isSelected);
      bar.classList.toggle('is-dimmed', !isActive);
    });

    this.renderInspector(selectedPerson);
  }

  renderInspector(selectedPerson) {
    const ch = this.chapter;

    if (selectedPerson) {
      const lane = LANE_META[selectedPerson.lane];
      const contemporaries = getContemporariesOf(selectedPerson).sort(
        (a, b) => a.person.start - b.person.start
      );
      const ratingLabel =
        selectedPerson.rating === 'good'
          ? 'Faithful'
          : selectedPerson.rating === 'bad'
            ? 'Unfaithful'
            : selectedPerson.rating === 'mixed'
              ? 'Mixed Record'
              : '';

      this.dom.inspector.innerHTML = `
        <div class="insp-header">
          <div>
            <div class="insp-kicker">
              <span class="era-dot" style="background:${lane.color}"></span>
              <span>${selectedPerson.role}</span>
              ${ratingLabel ? `<span class="rating-pill rating-${selectedPerson.rating}">${ratingLabel}</span>` : ''}
            </div>
            <h3 class="insp-title">${selectedPerson.name}</h3>
            <div class="insp-span">${selectedPerson.spanText} · ${selectedPerson.scriptures}</div>
          </div>
          <button type="button" class="insp-clear-btn" id="btn-insp-clear">
            ✕ Clear Selection
          </button>
        </div>

        <p class="insp-note">${selectedPerson.note}</p>

        <div class="insp-actions">
          <a class="insp-link-btn" href="${selectedPerson.refUrl}" target="_blank" rel="noopener noreferrer">
            Read on wol.jw.org ↗
          </a>
          ${
            selectedPerson.milestoneId
              ? `<button type="button" class="insp-3d-btn" data-jump-3d="${selectedPerson.milestoneId}">View in 3D Timeline →</button>`
              : ''
          }
        </div>

        <div class="insp-section-title">
          Lived / Served at the Same Time as ${selectedPerson.name} (${contemporaries.length})
        </div>
        <div class="contemp-grid">
          ${
            contemporaries.length > 0
              ? contemporaries
                  .map(({ person: other, overlapYears }) => {
                    const oLane = LANE_META[other.lane];
                    return `
                      <button type="button" class="contemp-chip" data-focus-person="${other.id}">
                        <span class="contemp-top">
                          <span class="era-dot" style="background:${oLane.color}"></span>
                          <span class="contemp-name">${other.name}</span>
                        </span>
                        <span class="contemp-meta">${other.role.split('·')[0].trim()} · ~${overlapYears}y overlap</span>
                      </button>
                    `;
                  })
                  .join('')
              : `<p class="insp-empty">No other mapped contemporaries in this range.</p>`
          }
        </div>
      `;

      document.getElementById('btn-insp-clear')?.addEventListener('click', () => {
        this.selectedPersonId = null;
        this.updateHighlightsAndInspector(false);
      });
    } else {
      const alive = getAliveInYear(this.activeYear, ch.lanes);
      this.dom.inspector.innerHTML = `
        <div class="insp-header">
          <div>
            <div class="insp-kicker">
              <span class="era-dot" style="background:var(--accent-gold)"></span>
              <span>Drag the year slider above or tap anyone below</span>
            </div>
            <h3 class="insp-title">Alive / Active in ${formatYear(this.activeYear)}</h3>
          </div>
          <span class="insp-count-badge">${alive.length} active</span>
        </div>

        <div class="contemp-grid">
          ${
            alive.length > 0
              ? alive
                  .map((p) => {
                    const lane = LANE_META[p.lane];
                    return `
                      <button type="button" class="contemp-chip" data-focus-person="${p.id}">
                        <span class="contemp-top">
                          <span class="era-dot" style="background:${lane.color}"></span>
                          <span class="contemp-name">${p.name}</span>
                        </span>
                        <span class="contemp-meta">${p.role.split('·')[0].trim()} · ${p.spanText.split('(')[0].trim()}</span>
                      </button>
                    `;
                  })
                  .join('')
              : `<p class="insp-empty">No mapped individuals active in ${formatYear(this.activeYear)}. Drag the slider or tap a quick date pill above.</p>`
          }
        </div>
      `;
    }

    this.dom.inspector.querySelectorAll('[data-focus-person]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.focusPerson(btn.dataset.focusPerson);
      });
    });

    this.dom.inspector.querySelectorAll('[data-jump-3d]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.onJumpTo3D?.(btn.dataset.jump3d);
      });
    });
  }
}
