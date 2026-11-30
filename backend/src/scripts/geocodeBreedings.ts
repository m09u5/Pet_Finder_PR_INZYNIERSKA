import { prisma } from "../config/prisma";
import { geocodeMissingBreedings } from "../services/breeding.service";

const results = await geocodeMissingBreedings();

for (const { name, coordinates } of results) {
  console.log(
    coordinates ? `${name}: ${coordinates.latitude}, ${coordinates.longitude}` : `${name}: nie znaleziono lokalizacji`,
  );
}
console.log(`Hodowle bez współrzędnych: ${results.length}`);

await prisma.$disconnect();
