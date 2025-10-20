import React, { useEffect, useState } from 'react';
import axios from 'axios';

const ShopperAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAssignments = async () => {
    const shopperToken = localStorage.getItem('shopper_token');

    if (!shopperToken) {
      setError('Unauthorized access. Please log in as a shopper.');
      setLoading(false);
      return;
    }

    try {
      const decoded = JSON.parse(atob(shopperToken.split('.')[1])); // Decode token
      const userId = decoded?.id;

      if (!userId) {
        setError('Invalid shopper token. Please log in again.');
        setLoading(false);
        return;
      }

      axios.defaults.headers.common['Authorization'] = `Bearer ${shopperToken}`;

      const response = await axios.get(`https://backend.yeniesuq.com/api/assign/shopper-orders/${userId}`);
      const assignmentsData = response.data.assignments || [];

      setAssignments(assignmentsData);

      if (assignmentsData.length === 0) {
        setError('No assignments found for your account.');
      }
    } catch (err) {
      console.error('Error fetching shopper assignments:', err);
      setError('Error fetching assignments. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  if (loading) {
    return <div>Loading shopper assignments...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  return (
    <div>
      <h1>Shopper Assigned Orders</h1>
      <ul>
        {assignments.map((assignment) => (
          <li key={assignment.id}>
            Order ID: {assignment.order_id}, Status: {assignment.status}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ShopperAssignments;
