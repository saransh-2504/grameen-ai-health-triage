# Databricks notebook source
from pyspark.sql import SparkSession

spark = SparkSession.builder.getOrCreate()

print("✅ Spark Session Ready")

# COMMAND ----------

import random

# ── Curated high-quality training samples ────────────────────────────────────
data = [
    # HIGH severity
    ("chest pain breathlessness", "high"),
    ("severe chest pain", "high"),
    ("high fever chills", "high"),
    ("shortness of breath", "high"),
    ("persistent cough blood", "high"),
    ("extreme fatigue weight loss", "high"),
    ("unconscious unresponsive", "high"),
    ("stroke paralysis face drooping", "high"),
    ("heart attack arm pain sweating", "high"),
    ("severe allergic reaction swelling", "high"),
    ("difficulty breathing wheezing", "high"),
    ("blood in urine", "high"),
    ("coughing blood hemoptysis", "high"),
    ("seizure convulsion", "high"),
    ("severe head injury", "high"),
    ("diabetic emergency low sugar", "high"),
    ("sans lena mushkil", "high"),
    ("seene mein dard", "high"),
    # MEDIUM severity
    ("fever headache", "medium"),
    ("vomiting dehydration", "medium"),
    ("body pain weakness", "medium"),
    ("dizziness fatigue", "medium"),
    ("nausea stomach pain", "medium"),
    ("joint pain swelling", "medium"),
    ("headache blurred vision", "medium"),
    ("fever rash", "medium"),
    ("abdominal pain diarrhea", "medium"),
    ("fever body ache sweating", "medium"),
    ("migraine light sensitivity", "medium"),
    ("urinary tract infection burning", "medium"),
    ("ear pain discharge", "medium"),
    ("skin rash itching", "medium"),
    ("muscle cramps spasms", "medium"),
    ("indigestion bloating", "medium"),
    ("constipation stomach pain", "medium"),
    ("toothache jaw pain", "medium"),
    ("knee pain difficulty walking", "medium"),
    ("bukhar sar dard", "medium"),
    ("pet dard ulti", "medium"),
    ("kamzori thakan", "medium"),
    # LOW severity
    ("cold cough", "low"),
    ("mild fever", "low"),
    ("runny nose sneezing", "low"),
    ("sore throat mild fever", "low"),
    ("back pain stiffness", "low"),
    ("common cold sneezing", "low"),
    ("mild headache", "low"),
    ("dry cough no fever", "low"),
    ("mild stomach upset", "low"),
    ("fatigue tiredness", "low"),
    ("mild skin irritation", "low"),
    ("naak behna chheenk", "low"),
    ("gala dard halka bukhar", "low"),
]

# ── Auto-generate 60 more samples for better model generalization ─────────────
symptoms_pool = {
    "high":   ["severe pain", "chest tightness", "high fever", "breathlessness", "blood loss",
               "unconscious", "seizure", "stroke", "heart pain", "difficulty breathing"],
    "medium": ["fever", "headache", "nausea", "body ache", "vomiting", "fatigue",
               "stomach pain", "joint pain", "rash", "dizziness", "weakness", "cough fever"],
    "low":    ["mild cough", "sneezing", "runny nose", "sore throat", "mild fever",
               "tiredness", "back pain", "dry cough", "mild headache", "skin itch"],
}

random.seed(42)
for sev, pool in symptoms_pool.items():
    for _ in range(20):
        s = " ".join(random.sample(pool, min(2, len(pool))))
        data.append((s, sev))

columns = ["symptoms", "severity"]

df = spark.createDataFrame(data, columns)

df.show()

# COMMAND ----------

df.write.format("delta").mode("overwrite").saveAsTable("health_data")

# COMMAND ----------

df = spark.read.table("health_data")
df.show()

# COMMAND ----------

from pyspark.ml.feature import Tokenizer, HashingTF, StringIndexer
from pyspark.ml.classification import LogisticRegression
from pyspark.ml import Pipeline

# Convert text → words
tokenizer = Tokenizer(inputCol="symptoms", outputCol="words")

# Convert words → numerical features (numFeatures=1000 for better accuracy)
hashingTF = HashingTF(inputCol="words", outputCol="features", numFeatures=1000)

# Convert labels (low, medium, high) → numbers
indexer = StringIndexer(inputCol="severity", outputCol="label")

# ML model
lr = LogisticRegression(maxIter=10)

# Pipeline (VERY IMPORTANT)
pipeline = Pipeline(stages=[tokenizer, hashingTF, indexer, lr])

# Train model
model = pipeline.fit(df)

print("✅ AI Model Trained Successfully")

# COMMAND ----------

test_data = spark.createDataFrame(
    [("fever vomiting headache",)], ["symptoms"]
)

prediction = model.transform(test_data)

prediction.select("symptoms", "prediction").show()

# COMMAND ----------

labels = ["low", "medium", "high"]

from pyspark.sql.functions import udf
from pyspark.sql.types import StringType

def map_prediction(pred):
    return labels[int(pred)]

map_udf = udf(map_prediction, StringType())

final = prediction.withColumn("severity_level", map_udf("prediction"))

final.select("symptoms", "severity_level").show()

# COMMAND ----------

medicine_data = [
    # paracetamol
    ("paracetamol", 100), ("paracetamol", 120), ("paracetamol", 150),
    ("paracetamol", 130), ("paracetamol", 115), ("paracetamol", 140),
    # crocin
    ("crocin", 80), ("crocin", 90), ("crocin", 110),
    ("crocin", 95), ("crocin", 85), ("crocin", 100),
    # ibuprofen
    ("ibuprofen", 70), ("ibuprofen", 85), ("ibuprofen", 95),
    ("ibuprofen", 78), ("ibuprofen", 88), ("ibuprofen", 75),
    # aspirin
    ("aspirin", 60), ("aspirin", 75), ("aspirin", 85),
    ("aspirin", 68), ("aspirin", 72), ("aspirin", 80),
    # amoxicillin
    ("amoxicillin", 50), ("amoxicillin", 65), ("amoxicillin", 80),
    ("amoxicillin", 58), ("amoxicillin", 70), ("amoxicillin", 62),
    # cetirizine
    ("cetirizine", 40), ("cetirizine", 55), ("cetirizine", 65),
    ("cetirizine", 48), ("cetirizine", 52), ("cetirizine", 60),
    # ORS
    ("ORS", 120), ("ORS", 140), ("ORS", 160),
    ("ORS", 135), ("ORS", 150), ("ORS", 145),
    # insulin
    ("insulin", 30), ("insulin", 45), ("insulin", 60),
    ("insulin", 38), ("insulin", 42), ("insulin", 55),
    # antacid
    ("antacid", 90), ("antacid", 110), ("antacid", 130),
    ("antacid", 100), ("antacid", 120), ("antacid", 115),
]

med_df = spark.createDataFrame(medicine_data, ["medicine", "demand"])

med_df.show()

# COMMAND ----------

from pyspark.sql.functions import avg

prediction_med = med_df.groupBy("medicine") \
    .agg(avg("demand").alias("predicted_demand"))

prediction_med.show()

# COMMAND ----------

from pyspark.sql.functions import round

prediction_med = prediction_med.withColumn(
    "predicted_demand",
    round("predicted_demand", 0)
)

prediction_med.show()

# COMMAND ----------

test_data = spark.createDataFrame(
    [("bukhar sar dard",)], ["symptoms"]
)

model.transform(test_data).show()

# COMMAND ----------

labels = ["low", "medium", "high"]

from pyspark.sql.functions import udf
from pyspark.sql.types import StringType

def map_prediction(pred):
    return labels[int(pred)]

map_udf = udf(map_prediction, StringType())

final = model.transform(test_data) \
    .withColumn("severity_level", map_udf("prediction")) \
    .select("symptoms", "severity_level")

final.show()

# COMMAND ----------

data = [
    ("fever headache", "medium"),
    ("chest pain breathlessness", "high"),
    ("cold cough", "low"),
    ("vomiting dehydration", "medium"),
    ("severe chest pain", "high"),
    ("mild fever", "low"),
    ("body pain weakness", "medium"),
    ("dizziness fatigue", "medium"),
    ("high fever chills", "high"),
    ("runny nose sneezing", "low"),
    ("nausea stomach pain", "medium"),
    ("shortness of breath", "high")
]

# COMMAND ----------

HashingTF(numFeatures=1000)

# COMMAND ----------

model = pipeline.fit(df)

print("✅ Model Retrained with better features")

# COMMAND ----------

test_data = spark.createDataFrame([
    ("fever headache",),
    ("chest pain breathlessness",),
    ("bukhar sar dard",),
    ("body pain weakness",),
    ("nausea stomach pain",)
], ["symptoms"])

# COMMAND ----------

prediction = model.transform(test_data)

# COMMAND ----------

labels = ["low", "medium", "high"]

from pyspark.sql.functions import udf
from pyspark.sql.types import StringType

def map_prediction(pred):
    return labels[int(pred)]

map_udf = udf(map_prediction, StringType())

final = prediction.withColumn("severity_level", map_udf("prediction"))

final.select("symptoms", "severity_level").show()

# COMMAND ----------

label_order = model.stages[2].labels
print(label_order)

# COMMAND ----------

from pyspark.sql.functions import udf
from pyspark.sql.types import StringType

label_order = model.stages[2].labels

def map_prediction(pred):
    return label_order[int(pred)]

map_udf = udf(map_prediction, StringType())

final = prediction.withColumn("severity_level", map_udf("prediction"))

final.select("symptoms", "severity_level").show()

# COMMAND ----------

