import {
  MAP_CHAPTERS,
  LANE_META,
  PEOPLE,
  formatYear,
  getAliveInYear,
  getContemporariesOf,
} from './people.js';

/**
 * Packs intervals onto minimum non-overlapping horizontal sub-rows
 * so sequential reigns (like Kings of Judah / Israel) form clean continuous tracks,
 * while overlapping lifespans (like Patriarchs or Prophets) stack gracefully.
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
      chartScroll: document.getElementById('map-chart-scroll'),
      chartCanvas: document.getElementById('map-chart-canvas'),
      inspector: document.getElementById('map-inspector'),
    };

    this.init();
  }

  init() {
    this.renderChapterTabs();
    this.bindEvents();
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

    // Search input across all 75+ biblical figures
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

  selectChapter(chapterId, targetYear = null, keepSelection = false) {
    this.activeChapterId = chapterId;
    const ch = this.chapter;
    if (!keepSelection) this.selectedPersonId = null;

    // Update chapter tab states
    this.dom.chapterTabs.querySelectorAll('.map-tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.chapter === chapterId);
    });

    // Update chapter context & reference link
    this.dom.chapterNote.textContent = ch.note;
    this.dom.chapterRefLink.textContent = ch.refTitle;
    this.dom.chapterRefLink.href = ch.refUrl;

    // Configure Year Slider
    this.dom.yearSlider.min = String(ch.startYear);
    this.dom.yearSlider.max = String(ch.endYear);
    this.dom.yearSlider.step = String(ch.step || 1);

    const clampedYear = Math.max(
      ch.startYear,
      Math.min(ch.endYear, targetYear ?? ch.defaultYear)
    );
    this.activeYear = clampedYear;
    this.dom.yearSlider.value = String(clampedYear);

    // Render Marker Quick-Jump Pills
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

    this.renderChart();
    this.updateHighlightsAndInspector(true);
  }

  /**
   * Jump directly to a specific biblical person (switching chapter if needed)
   */
  focusPerson(personId) {
    const person = PEOPLE.find((p) => p.id === personId);
    if (!person) return;

    // Find best matching chapter for this person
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
      this.selectChapter(targetChapter.id, midYear, true);
    } else {
      this.activeYear = Math.max(this.chapter.startYear, Math.min(this.chapter.endYear, midYear));
      this.dom.yearSlider.value = String(this.activeYear);
      this.updateHighlightsAndInspector(true);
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

  renderChart() {
    const ch = this.chapter;
    const people = this.chapterPeople;
    const span = ch.endYear - ch.startYear;

    // Give denser chapters (like 39 kings & 16 prophets across 390 yrs) extra horizontal breathing room
    const canvasMinWidth =
      ch.id === 'divided' ? 1950 : ch.id === 'judges' ? 1450 : ch.id === 'exile' ? 1250 : 1150;
    this.dom.chartCanvas.style.minWidth = `${canvasMinWidth}px`;

    // Generate clean century / half-century axis ticks
    const tickStep = span > 1500 ? 500 : span > 420 ? 100 : span > 250 ? 25 : 20;
    const firstTick = Math.ceil(ch.startYear / tickStep) * tickStep;
    const ticks = [];
    for (let y = firstTick; y <= ch.endYear; y += tickStep) {
      ticks.push(y);
    }

    // Build HTML for axis + swimlanes + vertical hairline cursor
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

    // Render each swimlane in chapter
    ch.lanes.forEach((laneId) => {
      const meta = LANE_META[laneId];
      const lanePeople = people.filter((p) => p.lane === laneId);
      if (lanePeople.length === 0) return;

      // Patriarchs look clearest stacked 1-per-row to visualize the descending lifespan staircase.
      // Kings & Judges pack with enough visual breathing room so short-reign labels don't collide.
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
                      const width = Math.max(right - left, 3.6);
                      const ratingClass = p.rating ? `rating-${p.rating}` : '';
                      return `
                        <button
                          type="button"
                          class="person-bar ${ratingClass}"
                          data-person-id="${p.id}"
                          style="left:${left}%; width:${width}%; --lane-color:${meta.color};"
                          title="${p.name} (${p.spanText})"
                        >
                          <span class="bar-dot" aria-hidden="true"></span>
                          <span class="bar-label">${p.name}</span>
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

    // Bind bar clicks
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

    // Click anywhere on background chart track to scrub Year Hairline immediately
    this.dom.chartCanvas.addEventListener('click', (e) => {
      if (e.target.closest('.person-bar')) return;
      const rect = this.dom.chartCanvas.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const clickedYear = Math.round(ch.startYear + ratio * (ch.endYear - ch.startYear));
      this.selectedPersonId = null;
      this.setYear(clickedYear, false);
    });
  }

  updateHighlightsAndInspector(scrollToActive = false) {
    const ch = this.chapter;
    const pct = this.yearToPct(this.activeYear);

    // Move Vertical Year Hairline
    const cursorLine = document.getElementById('map-cursor-line');
    const cursorBadge = document.getElementById('map-cursor-badge');
    if (cursorLine) cursorLine.style.left = `${pct}%`;
    if (cursorBadge) cursorBadge.textContent = formatYear(this.activeYear);
    this.dom.yearReadout.textContent = formatYear(this.activeYear);

    // Scroll horizontally to keep active year centered on narrow/mobile screens
    if (scrollToActive && this.dom.chartScroll) {
      const canvasW = this.dom.chartCanvas.scrollWidth;
      const viewW = this.dom.chartScroll.clientWidth;
      const targetX = (pct / 100) * canvasW - viewW * 0.45;
      this.dom.chartScroll.scrollTo({
        left: Math.max(0, targetX),
        behavior: 'smooth',
      });
    }

    // Highlight bars either by selected person + their contemporaries, OR by activeYear intersection
    const selectedPerson = this.selectedPersonId
      ? PEOPLE.find((p) => p.id === this.selectedPersonId)
      : null;

    let activeIds = new Set();
    if (selectedPerson) {
      activeIds.add(selectedPerson.id);
      getContemporariesOf(selectedPerson).forEach((c) => activeIds.add(c.person.id));
    } else {
      getAliveInYear(this.activeYear, ch.lanes).forEach((p) => activeIds.add(p.id));
    }

    this.dom.chartCanvas.querySelectorAll('.person-bar').forEach((bar) => {
      const pid = bar.dataset.personId;
      const isSelected = selectedPerson && pid === selectedPerson.id;
      const isActive = activeIds.has(pid);
      bar.classList.toggle('is-selected', Boolean(isSelected));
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
          <button type="button" class="insp-clear-btn" id="btn-insp-clear" title="Show everyone alive in ${formatYear(this.activeYear)}">
            Show Year View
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
          Who Was Alive / Serving at the Same Time (${contemporaries.length})
        </div>
        <div class="contemp-grid">
          ${
            contemporaries.length > 0
              ? contemporaries
                  .map(({ person: other, overlapYears }) => {
                    const oLane = LANE_META[other.lane];
                    return `
                      <button type="button" class="contemp-chip" data-focus-person="${other.id}">
                        <span class="era-dot" style="background:${oLane.color}"></span>
                        <span class="contemp-name">${other.name}</span>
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
              <span>Synchronized Snapshot · Tap any person to map their overlaps</span>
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
                        <span class="era-dot" style="background:${lane.color}"></span>
                        <span class="contemp-name">${p.name}</span>
                        <span class="contemp-meta">${p.role.split('·')[0].trim()} · ${p.spanText.split('(')[0].trim()}</span>
                      </button>
                    `;
                  })
                  .join('')
              : `<p class="insp-empty">Drag the year slider or click anywhere on the timeline above to inspect who was alive or serving.</p>`
          }
        </div>
      `;
    }

    // Wire contemporary chips & Jump-to-3D button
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
