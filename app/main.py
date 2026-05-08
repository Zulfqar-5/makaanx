from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def read_root():
    return {"message": "Welcome to the AI Microservice!"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}