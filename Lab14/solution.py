from __future__ import annotations


def average_positive(values: list[float]) -> float:
    """Возвращает среднее арифметическое положительных чисел из списка.

    Вызывает ValueError, если в списке нет ни одного положительного числа.
    """
    positives = [x for x in values if x > 0]
    if not positives:
        raise ValueError("Список должен содержать хотя бы одно положительное число")
    return sum(positives) / len(positives)


def average_positive_buggy(values: list[float]) -> float:
    """Вариант с намеренным дефектом для воспроизведения ошибки до исправления."""
    positives = [x for x in values if x > 0]
    # Дефект: при пустом списке positives возникает ZeroDivisionError
    return sum(positives) / len(positives)


if __name__ == "__main__":
    sample = [-3, 0, 2, 4]
    print("Среднее положительных:", average_positive(sample))