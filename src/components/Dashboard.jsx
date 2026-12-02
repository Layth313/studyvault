function Dashboard({
  totalNotes,
  completedCount,
  activeCount,
  completionRate
}) {
  const statistics = [
    {
      label: "Total notes",
      value: totalNotes,
      style: "total"
    },
    {
      label: "Completed",
      value: completedCount,
      style: "completed"
    },
    {
      label: "Active",
      value: activeCount,
      style: "active"
    }
  ];

  return (
    <section className="dashboard-panel">
      <h3>Dashboard</h3>

      <div className="stats-grid">
        {statistics.map(stat => (
          <div
            key={stat.label}
            className={`stat-card stat-${stat.style}`}
          >
            <span className="stat-label">
              {stat.label}
            </span>

            <strong className="stat-value">
              {stat.value}
            </strong>
          </div>
        ))}
      </div>

      <div className="completion-panel">
        <div className="completion-heading">
          <span>Completion rate</span>

          <strong>{completionRate}%</strong>
        </div>

        <progress
          value={completionRate}
          max={100}
          aria-label="Note completion rate"
        />

        <p>
          {completedCount} of {totalNotes} notes completed
        </p>
      </div>
    </section>
  );
}

export default Dashboard;
