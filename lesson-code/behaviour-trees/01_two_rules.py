def sequence(results):
    """Stop at the first child that does not succeed."""
    for r in results:
        if r != "SUCCESS":
            return r
    return "SUCCESS"


def fallback(results):
    """Stop at the first child that does not fail."""
    for r in results:
        if r != "FAILURE":
            return r
    return "FAILURE"


for children in (["SUCCESS", "SUCCESS"], ["SUCCESS", "FAILURE"], ["FAILURE", "SUCCESS"],
                 ["RUNNING", "SUCCESS"], ["FAILURE", "FAILURE"]):
    print(f"{str(children):24s} sequence {sequence(children):8s} fallback {fallback(children)}")
