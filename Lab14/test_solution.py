import unittest

from solution import average_positive, average_positive_buggy


class TestAveragePositive(unittest.TestCase):
    """Модульные тесты (Arrange - Act - Assert) для average_positive."""

    def test_mixed_values(self) -> None:
        # Arrange
        data = [-5, 0, 4, 6]
        expected = 5.0

        # Act
        actual = average_positive(data)

        # Assert
        self.assertEqual(actual, expected)

    def test_single_positive_value(self) -> None:
        result = average_positive([10])
        self.assertEqual(result, 10.0)

    def test_floating_point_average(self) -> None:
        result = average_positive([0.1, 0.2])
        self.assertAlmostEqual(result, 0.15, places=7)

    def test_empty_list_raises_value_error(self) -> None:
        with self.assertRaises(ValueError):
            average_positive([])

    def test_no_positive_values_raises_value_error(self) -> None:
        with self.assertRaises(ValueError):
            average_positive([-10, -2.5, 0])

    def test_reproduce_buggy_zero_division(self) -> None:
        """Демонстрирует фактический сбой до исправления на пустом списке."""
        with self.assertRaises(ZeroDivisionError):
            average_positive_buggy([])


if __name__ == "__main__":
    unittest.main(verbosity=2)