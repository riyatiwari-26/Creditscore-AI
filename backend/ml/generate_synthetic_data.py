import csv, random
random.seed(42)
fields=["monthly_income","monthly_expenses","monthly_savings","existing_emi","other_obligations","emergency_savings","income_stability","income_consistency","repayment_history","score"]
with open("synthetic_profiles.csv","w",newline="",encoding="utf-8") as f:
    w=csv.DictWriter(f,fieldnames=fields);w.writeheader()
    for _ in range(1000):
        income=random.randint(12000,200000)
        expenses=random.randint(int(income*.25),int(income*.75))
        savings=random.randint(0,int(income*.35))
        emi=random.randint(0,int(income*.25))
        obligations=random.randint(0,int(income*.15))
        emergency=random.randint(0,int(income*8))
        stability=random.choice(["Stable","Mostly stable","Variable"])
        consistency=random.choice(["Consistent","Moderately consistent","Inconsistent"])
        repayment=random.choice(["Good","No history","Late occasionally"])
        debt=(emi+obligations)/income
        score=300
        score += 180 if savings/income>=.20 else 130 if savings/income>=.10 else 70
        score += 180 if debt<=.30 else 110 if debt<=.50 else 20
        score += 170 if emergency>=income*3 else 90 if emergency>=income else 0
        score += 120 if stability!="Variable" or consistency!="Inconsistent" else 50
        score += 50 if repayment=="Good" else 0
        w.writerow({"monthly_income":income,"monthly_expenses":expenses,"monthly_savings":savings,"existing_emi":emi,"other_obligations":obligations,"emergency_savings":emergency,"income_stability":stability,"income_consistency":consistency,"repayment_history":repayment,"score":min(1000,max(0,score))})
