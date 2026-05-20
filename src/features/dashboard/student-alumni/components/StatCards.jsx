import {
  TotalIcon,
  InProgressIcon,
  CompletedIcon,
} from "./icons/DashboardIcons";
import "./StatCards.css";

function StatCards({ totalRequests = 0, inProgress = 0, completed = 0 }) {
  return (
    <div className="stat-cards-row">
      <div className="stat-card">
        <div className="stat-icon stat-icon--blue">
          <TotalIcon />
        </div>
        <div className="stat-info">
          <p className="stat-label">Total Requests</p>
          <p className="stat-count">{totalRequests}</p>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon stat-icon--orange">
          <InProgressIcon />
        </div>
        <div className="stat-info">
          <p className="stat-label">In Progress</p>
          <p className="stat-count">{inProgress}</p>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon stat-icon--green">
          <CompletedIcon />
        </div>
        <div className="stat-info">
          <p className="stat-label">Completed</p>
          <p className="stat-count">{completed}</p>
        </div>
      </div>
    </div>
  );
}

export default StatCards;
