const express = require('express');
const router = express.Router();

let tasks = [
  { id: 1, title: 'Estudar para a prova' },
  { id: 2, title: 'Terminar o trabalho' }
];

router.get('/', (req, res) => res.json(tasks));

router.post('/', (req, res) => {
  const newTask = { id: Date.now(), title: req.body.title };
  tasks.push(newTask);
  res.status(201).json(newTask);
});

router.delete('/:id', (req, res) => {
  const { id } = req.params;
  tasks = tasks.filter(t => t.id != id);
  res.status(204).send();
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const task = tasks.find(t => t.id == id);
  if (task) {
    task.title = req.body.title;
    return res.json(task);
  }
  res.status(404).json({ message: "Tarefa não encontrada" });
});

module.exports = router;