/**
 * ML Client Service:
 * Handles HTTP communication between Express backend and the Python FastAPI ML microservice.
 * Enforces separation of concerns so the browser never interacts directly with Python.
 */

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';

/**
 * Sends structured internship features to Python FastAPI service.
 * @param {Object} features
 * @returns {Promise<Object>}
 */
const predictInternship = async (features) => {
  try {
    const response = await fetch(`${ML_SERVICE_URL}/predict/internship`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(features),
      signal: AbortSignal.timeout(8000), // 8-second timeout
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const msg = errorData.detail || `ML Service responded with HTTP ${response.status}`;
      throw new Error(msg);
    }

    return await response.json();
  } catch (error) {
    if (error.name === 'TimeoutError') {
      throw new Error('Machine Learning service request timed out. Please try again.');
    }
    if (error.cause && error.cause.code === 'ECONNREFUSED') {
      throw new Error('Machine Learning service is currently offline. Please ensure the Python FastAPI microservice is running on port 8000.');
    }
    throw new Error(error.message || 'Failed to communicate with Machine Learning service.');
  }
};

/**
 * Sends structured job offer features to Python FastAPI service.
 * @param {Object} features
 * @returns {Promise<Object>}
 */
const predictJobOffer = async (features) => {
  try {
    const response = await fetch(`${ML_SERVICE_URL}/predict/job-offer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(features),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const msg = errorData.detail || `ML Service responded with HTTP ${response.status}`;
      throw new Error(msg);
    }

    return await response.json();
  } catch (error) {
    if (error.name === 'TimeoutError') {
      throw new Error('Machine Learning service request timed out. Please try again.');
    }
    if (error.cause && error.cause.code === 'ECONNREFUSED') {
      throw new Error('Machine Learning service is currently offline. Please ensure the Python FastAPI microservice is running on port 8000.');
    }
    throw new Error(error.message || 'Failed to communicate with Machine Learning service.');
  }
};

/**
 * Health check ping to Python FastAPI service
 */
const checkMlHealth = async () => {
  try {
    const res = await fetch(`${ML_SERVICE_URL}/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(3000),
    });
    return res.ok;
  } catch {
    return false;
  }
};

module.exports = {
  predictInternship,
  predictJobOffer,
  checkMlHealth,
};
