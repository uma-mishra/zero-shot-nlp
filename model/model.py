# model/model.py
from transformers import pipeline
import threading

# Load model in a thread-safe way (will download first time)
# We create the pipeline once at module import.
_pipe = None
_pipe_lock = threading.Lock()

def get_pipe():
    global _pipe
    if _pipe is None:
        with _pipe_lock:
            if _pipe is None:
                # This will download and cache the model the first time.
                _pipe = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")
    return _pipe

def classify(text, labels):
    """
    text: str
    labels: list of str
    returns: dict with labels, scores, sequence
    """
    pipe = get_pipe()
    # pipeline returns a dict: {labels: [...], scores: [...], sequence: '...'}
    res = pipe(text, labels)
    # Normalize output into JSON serializable types (floats)
    return {
        "sequence": res.get("sequence"),
        "labels": res.get("labels"),
        "scores": [float(s) for s in res.get("scores", [])]
    }
