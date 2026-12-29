"""Sample data. A real server would read this from a database."""

DATES = ["2024-11-15", "2024-11-16", "2024-11-17"]


def _restaurant(cuisine, rating, price, dishes, free_on):
    return {"cuisine": cuisine, "rating": rating, "price": price, "dishes": dishes, "free_on": free_on}


RESTAURANTS = {
    "Spice Palace": _restaurant("Indian", 4.5, "₹₹", ["Butter Chicken", "Biryani"], ["2024-11-15", "2024-11-17"]),
    "Curry House": _restaurant("Indian", 4.3, "₹₹", ["Paneer Tikka", "Dal Makhani"], ["2024-11-15", "2024-11-17"]),
    "Taj Flavors": _restaurant("Indian", 4.7, "₹₹₹", ["Biryani", "Tandoori Chicken"], ["2024-11-16", "2024-11-17"]),
    "Pizza Bella": _restaurant("Italian", 4.4, "₹₹", ["Margherita Pizza", "Tiramisu"], ["2024-11-16", "2024-11-17"]),
    "Pasta Dreams": _restaurant("Italian", 4.6, "₹₹₹", ["Truffle Pasta", "Lasagna"], ["2024-11-15", "2024-11-16"]),
    "Roma Kitchen": _restaurant("Italian", 4.2, "₹₹", ["Risotto", "Wood-fired Pizza"], ["2024-11-16", "2024-11-17"]),
    "Dragon House": _restaurant("Chinese", 4.5, "₹₹", ["Hakka Noodles", "Fried Rice"], ["2024-11-15", "2024-11-16"]),
    "Ming's Kitchen": _restaurant("Chinese", 4.3, "₹₹", ["Manchurian", "Hot and Sour Soup"], DATES),
    "Golden Wok": _restaurant("Chinese", 4.8, "₹₹₹", ["Szechuan Noodles", "Dim Sum"], ["2024-11-15", "2024-11-17"]),
    "Taco Fiesta": _restaurant("Mexican", 4.4, "₹₹", ["Fish Tacos", "Guacamole"], DATES),
    "Salsa Nights": _restaurant("Mexican", 4.6, "₹₹₹", ["Enchiladas", "Churros"], ["2024-11-17"]),
    "Burrito House": _restaurant("Mexican", 4.2, "₹₹", ["Loaded Burritos", "Nachos"], ["2024-11-15", "2024-11-16"]),
}
