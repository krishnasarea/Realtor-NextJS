const stats = [
  {
    title: "Current Year Transactions",
    value: "128",
    icon: "mdi mdi-calendar-clock text-success icon-lg",
    footer: "Year 2025",
  },
  {
    title: "Current Year Sale Volume",
    value: "$4,850,000",
    icon: "mdi mdi-cash-multiple text-info icon-lg",
    footer: "Year 2025",
  },
  {
    title: "Total Transactions",
    value: "1,452",
    icon: "mdi mdi-counter text-warning icon-lg",
    footer: "Total count of Transactions",
  },
  {
    title: "Total Sale Volume",
    value: "$62,410,000",
    icon: "mdi mdi-chart-bar text-danger icon-lg",
    footer: "Total Transaction Price",
  },
];

const activeTransactions = [
  {
    id: 1,
    name: "123 Oak St - Buyer",
    amount: "$420,000",
    contract: "Mar 02, 2025",
    deadline: "Apr 10, 2025",
    progress: 60,
  },
  {
    id: 2,
    name: "Sunset Condos - Unit 4A",
    amount: "$315,000",
    contract: "Feb 15, 2025",
    deadline: "Apr 01, 2025",
    progress: 35,
  },
  {
    id: 3,
    name: "Lakeside Listing - Seller",
    amount: "$780,000",
    contract: "Jan 22, 2025",
    deadline: "Mar 25, 2025",
    progress: 80,
  },
];

const recentActivity = [
  {
    id: 1,
    name: "Maple Ridge Transaction",
    status: "In Escrow",
    date: "Mar 12, 2025",
  },
  {
    id: 2,
    name: "Downtown Loft",
    status: "New Lead",
    date: "Mar 10, 2025",
  },
];

const upcomingTasks = [
  {
    id: 1,
    name: "Order inspection",
    checklist: "Sunset Condos - Unit 4A",
    due: "Mar 18, 2025",
  },
  {
    id: 2,
    name: "Review disclosures",
    checklist: "Lakeside Listing - Seller",
    due: "Mar 20, 2025",
  },
];

export default function DashboardPage() {
  return (
    <>
      <div className="row">
        {stats.map((stat) => (
          <div
            className="col-xl-3 col-lg-3 col-md-3 col-sm-6 grid-margin stretch-card"
            key={stat.title}
          >
            <div className="card card-statistics">
              <div className="card-body">
                <div className="d-flex flex-md-column flex-xl-row flex-wrap justify-content-between align-items-md-center justify-content-xl-between">
                  <div className="float-left">
                    <i className={stat.icon}></i>
                  </div>
                  <div className="float-right">
                    <p className="mb-0 text-right">{stat.title}</p>
                    <div className="fluid-container">
                      <h3 className="font-weight-medium text-right mb-0">
                        {stat.value}
                      </h3>
                    </div>
                  </div>
                </div>
                <p className="text-muted mt-3 mb-0 text-left text-md-center text-xl-left">
                  <i className="mdi mdi-calendar mr-1" aria-hidden="true"></i>{" "}
                  {stat.footer}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row">
        <div className="col-lg-12 grid-margin">
          <div className="card">
            <div className="card-body">
              <h4 className="card-title">Active Transactions</h4>
              <div className="table-responsive">
                <table className="table table-striped">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Transaction</th>
                      <th>Progress</th>
                      <th>Amount</th>
                      <th>Contract</th>
                      <th>Deadline</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeTransactions.map((row, index) => (
                      <tr key={row.id}>
                        <td className="font-weight-medium">{index + 1}</td>
                        <td>
                          <a className="text-primary font-weight-medium" href="#">
                            {row.name}
                          </a>
                        </td>
                        <td>
                          <div className="milestone-track-sm">
                            <div
                              className="milestone-track-fill"
                              style={{ width: `${row.progress}%` }}
                            ></div>
                            {[1, 2, 3, 4, 5].map((step, idx) => (
                              <span
                                key={step}
                                className={`milestone-dot-sm ${
                                  row.progress >= idx * 25 ? "completed" : ""
                                }`}
                                style={{ left: `${idx * 25}%` }}
                              >
                                {step}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td>{row.amount}</td>
                        <td>{row.contract}</td>
                        <td>{row.deadline}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="d-flex justify-content-end">
                  <nav>
                    <ul className="pagination">
                      <li className="page-item active">
                        <span className="page-link">1</span>
                      </li>
                      <li className="page-item">
                        <a className="page-link" href="#">
                          2
                        </a>
                      </li>
                    </ul>
                  </nav>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-6 col-xl-4 grid-margin stretch-card">
          <div className="card">
            <div className="card-body">
              <h4 className="card-title">Recent Activity</h4>
              <ul className="list-unstyled mb-0">
                {recentActivity.map((item) => (
                  <li className="mb-3" key={item.id}>
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <a className="font-weight-medium text-primary" href="#">
                          {item.name}
                        </a>
                        <div className="text-muted small">{item.status}</div>
                      </div>
                      <span className="text-muted small">{item.date}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-xl-4 grid-margin stretch-card">
          <div className="card">
            <div className="card-body">
              <h4 className="card-title">Upcoming Tasks</h4>
              <ul className="list-unstyled mb-0">
                {upcomingTasks.map((task) => (
                  <li className="mb-3" key={task.id}>
                    <div className="d-flex align-items-center justify-content-between">
                      <input type="checkbox" className="form-check-input mr-2" />
                      <div className="flex-grow-1">
                        <div className="font-weight-medium">{task.name}</div>
                        <div className="text-muted small">{task.checklist}</div>
                        <div className="text-muted small">Due {task.due}</div>
                      </div>
                      <a className="btn btn-xs btn-outline-primary ml-2" href="#">
                        View
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="col-md-12 col-xl-4 grid-margin stretch-card">
          <div className="row flex-grow">
            <div className="col-md-6 col-xl-12 grid-margin grid-margin-md-0 grid-margin-xl stretch-card">
              <div className="card card-statistics">
                <div className="card-body d-flex align-items-center">
                  <div className="d-flex flex-grow justify-content-between align-items-center">
                    <div>
                      <p className="mb-1 text-muted">Current Year Commission</p>
                      <h4 className="mb-0">$420,500</h4>
                    </div>
                    <div className="text-right">
                      <p className="mb-1 text-muted">Gifts</p>
                      <h6 className="mb-0 text-info">$18,200</h6>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-6 col-xl-12 stretch-card">
              <div className="card card-statistics">
                <div className="card-body d-flex align-items-center">
                  <div className="d-flex flex-grow justify-content-between align-items-center">
                    <div>
                      <p className="mb-1 text-muted">Tools</p>
                      <h4 className="mb-0">4 / 12 checked out</h4>
                    </div>
                    <div className="text-right">
                      <a className="btn btn-sm btn-outline-primary" href="#">
                        Manage
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
