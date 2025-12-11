const axios = require('axios');

const API_URL = 'http://localhost:3001/employees';

class ApiClient {
    async listEmployees() {
        try {
            const response = await axios.get(API_URL);
            return response.data;
        } catch (error) {
            console.error('Error listing employees:', error.message);
            throw error;
        }
    }

    async addEmployee(employeeData) {
        try {
            const response = await axios.post(API_URL, employeeData);
            return response.data;
        } catch (error) {
            console.error('Error adding employee:', error.message);
            throw error;
        }
    }

    async updateEmployee(id, employeeData) {
        try {
            const response = await axios.put(`${API_URL}/${id}`, employeeData);
            return response.data;
        } catch (error) {
            console.error('Error updating employee:', error.message);
            throw error;
        }
    }

    async deleteEmployee(id) {
        try {
            await axios.delete(`${API_URL}/${id}`);
            return true;
        } catch (error) {
            console.error('Error deleting employee:', error.message);
            throw error;
        }
    }
}

module.exports = new ApiClient();
