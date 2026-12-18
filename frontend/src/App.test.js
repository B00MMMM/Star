import { fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import App from './App';

jest.mock('axios');

afterEach(() => {
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

test('shows a useful message when loading tasks fails', async () => {
  const requestError = { response: { status: 500 } };
  axios.get.mockRejectedValueOnce(requestError);
  const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});

  render(<App />);

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not load tasks. Check the backend console.'
  );
  expect(consoleError).toHaveBeenCalledWith('[Tasks] Loading tasks failed: HTTP 500');
});

test('shows a useful message when adding a task fails', async () => {
  const requestError = { response: { status: 500 } };
  axios.get.mockResolvedValueOnce({ data: [] });
  axios.post.mockRejectedValueOnce(requestError);
  const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});

  render(<App />);
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Example task' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add task' }));

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not add task. Check the backend console.'
  );
  expect(axios.post).toHaveBeenCalledWith(
    `${window.location.protocol}//${window.location.hostname}:5000/api/tasks`,
    { title: 'Example task' }
  );
  expect(consoleError).toHaveBeenCalledWith('[Tasks] Adding task failed: HTTP 500');
});
