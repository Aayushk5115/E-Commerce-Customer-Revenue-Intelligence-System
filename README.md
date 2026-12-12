# E-Commerce Customer & Revenue Intelligence System

## Public dashboard

The public report analyzes the **UCI Online Retail** transaction export for a UK-based online retailer, covering December 2010 through December 2011. It reports gross sales, credits, net sales, sales invoices, identified customers, and monthly sales in GBP. The original data contains no product costs, so the report does not calculate profit.

**Source** · Daqing Chen (2015), [Online Retail](https://doi.org/10.24432/C5BW33), UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [original CSV](https://archive.ics.uci.edu/static/public/352/data.csv) contains 541,909 transaction lines. The dashboard aggregates positive-price, nonzero-quantity lines, counts distinct invoice and nonblank customer IDs on sales lines, and subtracts credits and cancellations from gross sales. Line values are rounded to pennies before summing.

Generated benchmark files in this repository are development fixtures. The public report and company catalog exclude the bundled fixtures. Uploaded company datasets have user-supplied provenance. The architecture and modeling notes below describe the broader project and its development workflows.

The public retailer selector also includes **Olist Marketplace**, with delivered merchandise sales in BRL, and an **anonymized maternity apparel retailer**, with observed browsing activity. Olist figures sum item prices on delivered orders, excluding freight. The maternity retailer data supports clicks and sessions. It does not contain transactions.

- [Brazilian E-Commerce Public Dataset by Olist](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce), [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Aggregate statistics are presented in this non-commercial portfolio.
- [Clickstream Data for Online Shopping](https://doi.org/10.24432/C5QK7X), UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Reproduce the two new reports by downloading the original archives and running `python scripts/summarize_public_retailers.py olist.zip clickstream.zip`.

The public sales reports include historical baseline forecasts using the mean of the six complete months before each dataset's last partial month. Forecasts are estimates based on historical observations.

## 📊 Project Overview
The **E-Commerce Customer & Revenue Intelligence System** is an end-to-end data analytics platform designed to transform raw e-commerce transactional data into actionable business insights. It provides deep visibility into revenue performance, customer segmentation (RFM), churn prediction, and future revenue forecasting.

This project was built from scratch, including realistic data generation, database design, data pipelining, machine learning models, RESTful APIs, and an interactive React dashboard.

## 💼 Business Problem
E-commerce businesses generate massive amounts of data but often struggle to identify actionable insights. Specifically, they need to answer:
- Who are our most valuable customers? (RFM Segmentation)
- Which customers are at risk of leaving? (Churn Prediction)
- How much revenue can we expect in the next 6 months? (Time Series Forecasting)
- Which products and marketing channels provide the highest ROI? (Analytics)

## 🎯 Objectives
- **Data Engineering**: Generate and validate a realistic 3-year dataset (100k+ orders, 20k+ customers).
- **Data Modeling**: Design a robust PostgreSQL schema.
- **Analytics**: Develop 40+ advanced SQL queries for core KPIs.
- **Machine Learning**: Implement K-Means clustering for customer segmentation and Random Forest/Logistic Regression for churn prediction.
- **Backend API**: Expose ML predictions and SQL analytics via FastAPI.
- **Frontend Dashboard**: Build a modern, responsive React dashboard using Vite, Tailwind CSS, and Recharts to visualize insights.

## 🏗️ Architecture & Technology Stack
- **Database**: PostgreSQL (Designed for analytical queries)
- **Data Pipeline**: Python, Pandas, NumPy
- **Machine Learning**: Scikit-Learn (K-Means, Random Forest, Logistic Regression), Statsmodels (ARIMA)
- **Backend API**: Python, FastAPI, SQLAlchemy
- **Frontend Dashboard**: React, Vite, Tailwind CSS, Recharts

## 📁 Repository Structure
```
├── analytics/         # Data analysis notebooks/scripts
├── backend/           # FastAPI application (main.py, models.py)
├── data/              # Raw generated CSVs and ML output
├── docs/              # Documentation (Architecture, Data Dictionary, etc.)
├── frontend/          # React + Vite dashboard
├── ml/                # Machine learning scripts (churn, rfm, forecasting)
├── scripts/           # Data generation and database loading scripts
├── sql/               # PostgreSQL schema and analytical queries
└── task.md            # Project task tracker
```

## 🚀 How to Run

1. **Clone the repository**
2. **Setup Python Environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: .\venv\Scripts\activate
   pip install -r requirements.txt
   ```
3. **Generate Data & Setup Database**
   - Run `python scripts/generate_data.py`
   - Setup a local PostgreSQL server (`localhost:5432`, `postgres/postgres`).
   - Run `python scripts/load_data.py`
4. **Run Machine Learning Pipelines**
   - `python ml/rfm_segmentation.py`
   - `python ml/churn_prediction.py`
   - `python ml/forecasting.py`
5. **Start the Backend Server**
   ```bash
   cd backend
   uvicorn main:app --reload
   ```
6. **Start the Frontend Dashboard**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## 📈 Key Deliverables & Insights
- **RFM Segmentation**: Successfully grouped customers into 5 core segments using K-Means clustering, allowing for targeted marketing.
- **Churn Prediction Model**: Achieved robust ROC-AUC scores using Random Forest, identifying high-risk customers with high precision.
- **Revenue Forecasting**: Utilized ARIMA to forecast the next 6 months of revenue with a 95% confidence interval.
- **Business Insights Engine**: Automated generation of key findings based on real-time KPI thresholds.

## 🤝 Author
Created as a professional portfolio project for Data Analyst / BI Analyst roles.
