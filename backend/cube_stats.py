def calculate_average(times, size):
    if len(times) < size:
        return None

    recent_times = times[-size:]

    dnf_count = recent_times.count(None)

    if dnf_count >= 2:
        return "DNF"

    valid_times = [time for time in recent_times if time is not None]

    valid_times.sort()

    # Remove the fastest solve
    valid_times.pop(0)

    # A single DNF already counts as the worst solve
    if dnf_count == 0:
        valid_times.pop()

    return round(sum(valid_times) / len(valid_times), 2)


def personal_best(times):
    valid_times = [time for time in times if time is not None]

    if not valid_times:
        return None

    return min(valid_times)


def apply_penalty(time, penalty):
    if penalty == "+2":
        return round(time + 2, 2)

    if penalty == "DNF":
        return None

    return time
