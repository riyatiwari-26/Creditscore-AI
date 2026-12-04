"""Optional Random Forest model demonstration using synthetic data."""
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score
import joblib

df=pd.read_csv("synthetic_profiles.csv")
X=df.select_dtypes(include="number").drop(columns=["score"])
y=df["score"]
X_train,X_test,y_train,y_test=train_test_split(X,y,test_size=.2,random_state=42)
model=RandomForestRegressor(n_estimators=150,random_state=42)
model.fit(X_train,y_train)
pred=model.predict(X_test)
print({"mae":round(mean_absolute_error(y_test,pred),2),"r2":round(r2_score(y_test,pred),4),"data":"100% synthetic"})
joblib.dump(model,"alternative_credit_model.joblib")
