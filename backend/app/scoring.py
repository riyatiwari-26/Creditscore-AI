def assess(data):
    income = max(float(data.get("monthly_income", 0)), 0)
    expenses = max(float(data.get("monthly_expenses", 0)), 0)
    savings = max(float(data.get("monthly_savings", 0)), 0)
    emi = max(float(data.get("existing_emi", 0)), 0)
    obligations = max(float(data.get("other_obligations", 0)), 0)
    emergency = max(float(data.get("emergency_savings", 0)), 0)

    score = 300
    positive, improve = [], []
    residual = income - expenses - emi - obligations

    if income > 0:
        saving_ratio = savings / income
        if saving_ratio >= .20:
            score += 180; positive.append("Strong monthly savings ratio")
        elif saving_ratio >= .10:
            score += 130; positive.append("Healthy monthly savings")
        else:
            score += 70; improve.append("Increase monthly savings toward at least 10% of income")
    else:
        improve.append("Add a verifiable income source")

    debt_ratio = (emi + obligations) / income if income else 1
    if debt_ratio <= .30:
        score += 180; positive.append("Manageable existing debt obligations")
    elif debt_ratio <= .50:
        score += 110
    else:
        score += 20; improve.append("Reduce existing EMI and other obligations")

    if emergency >= income * 3:
        score += 170; positive.append("Emergency fund covers 3+ months of income")
    elif emergency >= income:
        score += 90; positive.append("An emergency fund is being maintained")
    else:
        improve.append("Build an emergency fund covering several months")

    stability = str(data.get("income_stability", "")).lower()
    consistency = str(data.get("income_consistency", "")).lower()
    if "stable" in stability or "consistent" in consistency:
        score += 120; positive.append("Stable or consistent income profile")
    else:
        score += 50; improve.append("Build a record of consistent income")

    history = str(data.get("repayment_history", "")).lower()
    if "good" in history:
        score += 50; positive.append("Positive optional repayment history")
    elif "no history" in history:
        improve.append("No CIBIL or repayment history is not treated as negative evidence")

    score = max(0, min(1000, score))
    if score >= 800: category = "Strong Financial Readiness"
    elif score >= 650: category = "Good Financial Readiness"
    elif score >= 500: category = "Moderate Financial Readiness"
    elif score >= 300: category = "Needs Improvement"
    else: category = "Limited Financial Readiness"

    debt_ratio = (emi + obligations) / income if income else 1
    risk = "Low" if debt_ratio <= .30 and residual >= 0 else "Medium" if debt_ratio <= .50 and residual >= 0 else "High"
    loan_amount = max(float(data.get("requested_loan_amount", 0)), 0)
    tenure = max(float(data.get("requested_tenure_years", 0)), 0)
    annual_rate = max(float(data.get("requested_interest_rate", 0)), 0)
    estimated_emi = 0
    if loan_amount > 0 and tenure > 0:
        months = int(tenure * 12)
        monthly_rate = annual_rate / 1200
        if monthly_rate:
            estimated_emi = loan_amount * monthly_rate * ((1 + monthly_rate) ** months) / (((1 + monthly_rate) ** months) - 1)
        else:
            estimated_emi = loan_amount / months

    post_loan_residual = residual - estimated_emi
    if loan_amount > 0:
        total_obligation_ratio = (emi + obligations + estimated_emi) / income if income else 1
        if score >= 650 and total_obligation_ratio <= .40 and post_loan_residual >= 0:
            loan_decision = "Likely eligible"
            loan_decision_reason = "The estimated profile has sufficient residual income and an acceptable obligation ratio."
        elif score >= 500 and total_obligation_ratio <= .50 and post_loan_residual >= 0:
            loan_decision = "Needs review"
            loan_decision_reason = "A lender may consider the application after verifying income and repayment capacity."
        else:
            loan_decision = "Low readiness"
            loan_decision_reason = "The estimated loan EMI may be difficult to support based on current finances."
    else:
        loan_decision = "Not requested"
        loan_decision_reason = "Add a requested loan amount to estimate eligibility."

    return {"score": score, "category": category, "risk": risk, "positive_factors": positive, "improvement_factors": improve,
            "loan_decision": loan_decision, "loan_decision_reason": loan_decision_reason,
            "estimated_requested_emi": round(estimated_emi, 2),
            "disposable_income": residual,
            "model_version": "heuristic-v1.0", "data_source": "user-provided"}
