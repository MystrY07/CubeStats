from cube_stats import (
    calculate_average,
    personal_best,
    apply_penalty
)


# Average calculations

def test_average_of_five():
    times = [10, 12, 14, 16, 18]
    assert calculate_average(times, 5) == 14


def test_average_of_twelve():
    times = list(range(1, 13))
    assert calculate_average(times, 12) == 6.5


def test_insufficient_solves():
    times = [10, 12, 14]
    assert calculate_average(times, 5) is None


def test_average_uses_latest_solves():
    times = [50, 10, 12, 14, 16, 18]
    assert calculate_average(times, 5) == 14


def test_average_removes_best_and_worst():
    times = [5, 15, 16, 17, 100]
    assert calculate_average(times, 5) == 16


# Personal best

def test_personal_best():
    times = [15.32, 12.45, 18.21]
    assert personal_best(times) == 12.45


def test_empty_personal_best():
    assert personal_best([]) is None


# Penalties

def test_plus_two_penalty():
    assert apply_penalty(15.50, "+2") == 17.50


def test_dnf_penalty():
    assert apply_penalty(15.50, "DNF") is None


def test_no_penalty():
    assert apply_penalty(15.50, "None") == 15.50


# DNF handling

def test_average_with_one_dnf():
    times = [10, 12, 14, 16, None]
    assert calculate_average(times, 5) == 14


def test_average_with_two_dnfs():
    times = [10, 12, 14, None, None]
    assert calculate_average(times, 5) == "DNF"
