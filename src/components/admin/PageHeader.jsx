const PageHeader = ({
  actions,
  eyebrow,
  timeRange,
  setTimeRange,
  title = "Tổng quan",
  subtitle = "Chào mừng bạn trở lại, đây là hiệu suất của cửa hàng hôm nay.",
}) => {
  const showTimeRange = timeRange != null && typeof setTimeRange === "function";

  return (
    <header className="flex flex-col justify-between gap-3 border-b border-outline-variant/70 pb-4 md:flex-row md:items-center">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-0.5 text-xs font-semibold uppercase tracking-wider text-primary">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-xl font-semibold tracking-tight text-on-surface sm:text-2xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-0.5 max-w-3xl text-sm text-on-surface-variant">
            {subtitle}
          </p>
        ) : null}
      </div>
      {actions || showTimeRange ? (
        <div className="flex w-full shrink-0 flex-wrap items-center gap-2 md:w-auto md:justify-end">
          {actions}
          {showTimeRange ? (
            <div className="inline-flex h-9 items-center gap-2 rounded-lg border border-outline-variant bg-surface-container-lowest px-3">
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant">
                calendar_today
              </span>
              <select
                value={timeRange}
                onChange={(event) => setTimeRange(event.target.value)}
                className="cursor-pointer border-none bg-transparent text-xs font-medium text-on-surface outline-none focus:ring-0"
              >
                <option value="7days">7 ngày qua</option>
                <option value="30days">30 ngày qua</option>
                <option value="month">Tháng này</option>
                <option value="year">Năm nay</option>
              </select>
            </div>
          ) : null}
        </div>
      ) : null}
    </header>
  );
};

export default PageHeader;
