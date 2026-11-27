import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const projects = JSON.parse(readFileSync(new URL("../src/content/projects.json", import.meta.url), "utf8"));
const demos = new Set([
  "https://devjobs-peach-six.vercel.app",
  "https://mobile-digital-products.vercel.app",
  "https://abdoulrl2028-cloud-dev.github.io/meu-site-empresa/",
]);

test("catalog links stay on the public profile and verified demos", () => {
  assert.ok(projects.length >= 40);
  for (const project of projects) {
    assert.equal(project.trailer, null);
    assert.equal(project.image, null);
    assert.ok(project.summary.en && project.summary.pt && project.summary.fr);
    if (project.demo !== null) assert.ok(demos.has(project.demo));
    if (project.github !== null) {
      assert.ok(project.github.startsWith("https://github.com/abdoulrl2028-cloud-Dev/"));
    }
    if (project.status === "planned") {
      assert.equal(project.github, null);
      assert.equal(project.demo, null);
    }
  }
  const burkina = projects.find((project) => project.slug === "burkina-faso-services");
  assert.match(burkina.disclaimer.en, /not an application of the government/);
});
