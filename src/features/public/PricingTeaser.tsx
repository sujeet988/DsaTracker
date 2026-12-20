import { Col, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import { annualSavingsPercent, formatPrice } from "@/core/plans";
import { usePlans } from "@/core/queries";

export function PricingTeaser() {
  const { data: plans } = usePlans();
  if (!plans?.length) return null;
  const monthly = plans.find((p) => p.interval === "month");
  const annual = plans.find((p) => p.interval === "year");
  const savings = annualSavingsPercent(monthly, annual);

  return (
    <Row className="g-3">
      {plans.map((plan) => (
        <Col md={4} key={plan.id}>
          <div className="card card-body h-100">
            <div className="d-flex align-items-center gap-2">
              <h3 className="h5 mb-0">{plan.name}</h3>
              {plan.id === annual?.id && savings > 0 && <span className="badge text-bg-success">Save {savings}%</span>}
            </div>
            <p className="fs-3 fw-bold my-2">
              {formatPrice(plan)}
              {plan.interval && <span className="fs-6 fw-normal text-body-secondary"> / {plan.interval}</span>}
            </p>
            <ul className="list-unstyled small text-body-secondary mb-3 flex-grow-1">
              {(plan.features ?? []).map((f) => (
                <li key={f}><i className="bi bi-check2 text-success me-1" aria-hidden="true" />{f}</li>
              ))}
            </ul>
            <Link to="/signup" className={`btn ${plan.billingType === "free" ? "btn-primary" : "btn-outline-primary"}`}>
              {plan.billingType === "free" ? "Start free" : "Sign up to choose"}
            </Link>
          </div>
        </Col>
      ))}
    </Row>
  );
}
