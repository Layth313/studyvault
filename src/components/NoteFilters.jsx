function NoteFilters({
  search,
  categoryFilter,
  priorityFilter,
  statusFilter,
  sortOrder,
  categories,
  priorities,
  visibleCount,
  totalNotes,
  onSearchChange,
  onCategoryChange,
  onPriorityChange,
  onStatusChange,
  onSortChange,
  onReset
}) {
  return (
    <section className="filter-panel">
      <h3>Search and Filters</h3>

      <div className="search-field">
        <label>
          Search notes
          <input
            type="search"
            value={search}
            onChange={event =>
              onSearchChange(event.target.value)
            }
            placeholder="Search title or content"
          />
        </label>
      </div>

      <div className="filter-grid">
        <label>
          Category
          <select
            value={categoryFilter}
            onChange={event =>
              onCategoryChange(event.target.value)
            }
          >
            <option value="all">
              All categories
            </option>

            {categories.map(option => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label>
          Priority
          <select
            value={priorityFilter}
            onChange={event =>
              onPriorityChange(event.target.value)
            }
          >
            <option value="all">
              All priorities
            </option>

            {priorities.map(option => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label>
          Status
          <select
            value={statusFilter}
            onChange={event =>
              onStatusChange(event.target.value)
            }
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
        </label>

        <label>
          Sort by
          <select
            value={sortOrder}
            onChange={event =>
              onSortChange(event.target.value)
            }
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Title A-Z</option>
          </select>
        </label>
      </div>

      <div className="filter-footer">
        <p>
          Showing {visibleCount} of {totalNotes} notes
        </p>

        <button
          type="button"
          className="button-secondary"
          onClick={onReset}
        >
          Reset Filters
        </button>
      </div>
    </section>
  );
}

export default NoteFilters;
