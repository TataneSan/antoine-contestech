import type { ComponentType } from 'react'
import modules from './modules.json'

export type Section = { slug: string; title: string; Component: ComponentType }
export type ModuleDef = {
  id: string
  title: string
  level: 'L1'|'L2'|'L3'
  Intro?: ComponentType
  Sections?: Section[]
  Slides?: ComponentType
  playgrounds?: { id:string; kind:'python'|'sql'|'wasm'|'java'|'c'; title:string; initialCode?:string; base64?:string }[]
  miniProject?: { title:string; href:string }
}

// Stubs for modules not yet fully authored
const Stub = ({title}:{title:string}) => (
  <div>
    <h1>{title}</h1>
    <p>Contenu expositif en cours. Cette page est un stub minimal pour l’ossature.</p>
  </div>
)

// Fully authored modules imports
import ProgIntro from './prog-python/index.mdx'
import ProgSec1 from './prog-python/variables.mdx'
import ProgSec2 from './prog-python/boucles.mdx'
import ProgSec3 from './prog-python/fonctions.mdx'
import ProgSec4 from './prog-python/structures.mdx'
import ProgSec5 from './prog-python/fichiers.mdx'
import ProgSec6 from './prog-python/exceptions.mdx'
import ProgRessources from './prog-python/ressources.mdx'
import ProgSlides from './prog-python/slides.mdx'
import ProgModules from './prog-python/modules.mdx'
import ProgTyping from './prog-python/typing.mdx'
import ProgTests from './prog-python/tests.mdx'

import SqlIntro from './bases-sql/index.mdx'
import SqlSec1 from './bases-sql/modelisation.mdx'
import SqlSec2 from './bases-sql/select.mdx'
import SqlSec3 from './bases-sql/join.mdx'
import SqlSec4 from './bases-sql/agg.mdx'
import SqlSec5 from './bases-sql/indexes.mdx'
import SqlSec6 from './bases-sql/transactions.mdx'
import SqlAlg from './bases-sql/algebre-relationnelle.mdx'
import SqlNorm from './bases-sql/normalisation.mdx'
import SqlPlans from './bases-sql/plans-execution.mdx'
import SqlRessources from './bases-sql/ressources.mdx'
import SqlSlides from './bases-sql/slides.mdx'

import CompIntro from './compilation-wasm/index.mdx'
import CompSec1 from './compilation-wasm/lexing.mdx'
import CompSec2 from './compilation-wasm/parsing.mdx'
import CompSec3 from './compilation-wasm/ast.mdx'
import CompSec4 from './compilation-wasm/codegen.mdx'
import CompSec5 from './compilation-wasm/wasm.mdx'
import CompSec6 from './compilation-wasm/limits.mdx'
import CompSlides from './compilation-wasm/slides.mdx'
import CompRessources from './compilation-wasm/ressources.mdx'
import { WASM_42_BASE64 } from '@/lib/wasm-utils'

// New modules content
import IntroInfo from './intro-informatique/index.mdx'
import IntroInfoSlides from './intro-informatique/slides.mdx'
import IntroInfoSociete from './intro-informatique/societe.mdx'
import IntroInfoMatSoft from './intro-informatique/materiel-logiciel.mdx'
import IntroInfoRepr from './intro-informatique/representation.mdx'
import IntroInfoHistoire from './intro-informatique/histoire.mdx'
import IntroInfoRessources from './intro-informatique/ressources.mdx'
import IntroInfoGlossaire from './intro-informatique/glossaire.mdx'

import PCIntro from './algo-pensee-computationnelle/index.mdx'
import PCSlides from './algo-pensee-computationnelle/slides.mdx'
import PCDec from './algo-pensee-computationnelle/decomposition.mdx'
import PCAbs from './algo-pensee-computationnelle/abstraction.mdx'
import PCAlgo from './algo-pensee-computationnelle/algorithmes.mdx'
import PCComplex from './algo-pensee-computationnelle/complexite.mdx'
import PCAnimations from './algo-pensee-computationnelle/animations.mdx'

import MDIntro from './maths-discretes/index.mdx'
import MDSlides from './maths-discretes/slides.mdx'
import MDLogique from './maths-discretes/logique.mdx'
import MDEnsRel from './maths-discretes/ensembles-relations.mdx'
import MDGraphes from './maths-discretes/graphes.mdx'
import MDMod from './maths-discretes/modulaire.mdx'
import MDRessources from './maths-discretes/ressources.mdx'

import ArchIntro from './archi-systemes/index.mdx'
import ArchSlides from './archi-systemes/slides.mdx'
import ArchVon from './archi-systemes/von-neumann.mdx'
import ArchMem from './archi-systemes/memoire-cpu.mdx'
import ArchOS from './archi-systemes/os.mdx'
import ArchProc from './archi-systemes/processus-threads.mdx'
import ArchRessources from './archi-systemes/ressources.mdx'

import ElecIntro from './electronique-bases/index.mdx'
import ElecGrandeurs from './electronique-bases/grandeurs-modeles.mdx'
import ElecPassifs from './electronique-bases/composants-passifs.mdx'
import ElecSemi from './electronique-bases/semi-conducteurs.mdx'
import ElecLogique from './electronique-bases/logique-numerique.mdx'
import ElecInstrumentation from './electronique-bases/instrumentation.mdx'

// L2 — Algorithmique 1
import Algo1Intro from './algorithmique-1/index.mdx'
import Algo1Slides from './algorithmique-1/slides.mdx'
import Algo1ComplexiteAlg from './algorithmique-1/complexite-algorithmes.mdx'
import Algo1ComplexiteProb from './algorithmique-1/complexite-problemes.mdx'
import Algo1Tris from './algorithmique-1/tri-structures.mdx'
import Algo1Strategies from './algorithmique-1/strategies-fondamentales.mdx'
import Algo1Ressources from './algorithmique-1/ressources.mdx'

// L2 — Structures de données
import StructIntro from './structures-donnees/index.mdx'
import StructSlides from './structures-donnees/slides.mdx'
import StructTabListes from './structures-donnees/tableaux-listes.mdx'
import StructPilesFiles from './structures-donnees/piles-files.mdx'
import StructHachage from './structures-donnees/tables-hachage.mdx'
import StructArbresTas from './structures-donnees/arbres-tas.mdx'
import StructBST from './structures-donnees/bst.mdx'
import StructRessources from './structures-donnees/ressources.mdx'

// L2 — POO en Java
import PooJavaIntro from './poo-java/index.mdx'
import PooJavaSlides from './poo-java/slides.mdx'
import PooJavaModelisation from './poo-java/modelisation-objet.mdx'
import PooJavaHeritage from './poo-java/heritage-composition.mdx'
import PooJavaInterfaces from './poo-java/interfaces-generiques.mdx'
import PooJavaCollections from './poo-java/collections-streams.mdx'
import PooJavaQualite from './poo-java/qualite-tests.mdx'
import PooJavaOutillage from './poo-java/outillage-ecosysteme.mdx'
import PooJavaRessources from './poo-java/ressources.mdx'

// L2 — Programmation C
import ProgCIntro from './programmation-c/index.mdx'
import ProgCSlides from './programmation-c/slides.mdx'
import ProgCIntroLangage from './programmation-c/introduction-langage.mdx'
import ProgCTypes from './programmation-c/types-structures-controle.mdx'
import ProgCCodage from './programmation-c/codage-memoire.mdx'
import ProgCPointeurs from './programmation-c/gestion-memoire-pointeurs.mdx'
import ProgCUnix from './programmation-c/unix-avance.mdx'
import ProgCModularite from './programmation-c/modularite-compilation.mdx'
import ProgCValisp1 from './programmation-c/valisp-1-allocateur.mdx'
import ProgCValisp2 from './programmation-c/valisp-2-types-encodage.mdx'
import ProgCValisp3 from './programmation-c/valisp-3-environnement-gc.mdx'
import ProgCValisp4 from './programmation-c/valisp-4-parseur-interpreteur.mdx'
import ProgCValisp5 from './programmation-c/valisp-5-finitions.mdx'
import ProgCRessources from './programmation-c/ressources.mdx'

// L2 — Réseaux & Web
import NetIntro from './reseaux-web/index.mdx'
import NetSlides from './reseaux-web/slides.mdx'
import NetTCPIP from './reseaux-web/tcp-ip.mdx'
import NetDNS from './reseaux-web/dns.mdx'
import NetHTTP from './reseaux-web/http.mdx'
import NetREST from './reseaux-web/rest-apis.mdx'
import NetRouting from './reseaux-web/routage.mdx'
import NetCORS from './reseaux-web/cors.mdx'
import NetRessources from './reseaux-web/ressources.mdx'

// L2 — Systèmes d'exploitation — fondations
import OSL2Intro from './systemes-exploitation-l2/index.mdx'
import OSL2Slides from './systemes-exploitation-l2/slides.mdx'
import OSL2IntroCours from './systemes-exploitation-l2/intro-systemes-exploitation.mdx'
import OSL2Processus from './systemes-exploitation-l2/processus.mdx'
import OSL2Sync from './systemes-exploitation-l2/synchronisation-processus.mdx'
import OSL2Fichiers from './systemes-exploitation-l2/fichiers.mdx'
import OSL2FSUnix from './systemes-exploitation-l2/systeme-fichiers-unix.mdx'
import OSL2Tubes from './systemes-exploitation-l2/tubes-nommes.mdx'
import OSL2Reseaux from './systemes-exploitation-l2/introduction-reseaux.mdx'
import OSL2Sockets from './systemes-exploitation-l2/ipc-sockets.mdx'
import OSL2Memoire from './systemes-exploitation-l2/gestion-memoire.mdx'
import OSL2Ordonnancement from './systemes-exploitation-l2/ordonnancement.mdx'
import OSL2Ressources from './systemes-exploitation-l2/ressources.mdx'

// L2 — Paradigmes & patterns
import ParIntro from './paradigmes-patterns/index.mdx'
import ParSlides from './paradigmes-patterns/slides.mdx'
import ParImperatifObjet from './paradigmes-patterns/imperatif-objet.mdx'
import ParFonctionnel from './paradigmes-patterns/fonctionnel.mdx'
import ParPatterns from './paradigmes-patterns/patterns.mdx'
import ParRessources from './paradigmes-patterns/ressources.mdx'

// L2 — Automates & regex
import AutoIntro from './automates-regex/index.mdx'
import AutoSlides from './automates-regex/slides.mdx'
import AutoRegex from './automates-regex/regex.mdx'
import AutoAfnAfd from './automates-regex/afn-afd.mdx'
import AutoRessources from './automates-regex/ressources.mdx'

// L3 — Algorithmes avancés
import AdvIntro from './algo-avances/index.mdx'
import AdvSlides from './algo-avances/slides.mdx'
import AdvDyn from './algo-avances/dynamique.mdx'
import AdvGreedy from './algo-avances/greedy.mdx'
import AdvGraphes from './algo-avances/graphes-avances.mdx'
import AdvDijkstra from './algo-avances/dijkstra.mdx'
import AdvQuickSort from './algo-avances/quicksort.mdx'
import AdvGraphesParcours from './algo-avances/graphes-parcours.mdx'
import AdvAStar from './algo-avances/astar.mdx'
import AdvHuffman from './algo-avances/huffman.mdx'
import AdvNeuralNetworks from './algo-avances/neural-networks.mdx'
import AdvGeneticAlgorithms from './algo-avances/genetic-algorithms.mdx'
import AdvRessources from './algo-avances/ressources.mdx'

// L3 — Systèmes d’exploitation
import OSIntro from './systemes-exploitation/index.mdx'
import OSSlides from './systemes-exploitation/slides.mdx'
import OSOrd from './systemes-exploitation/ordonnancement.mdx'
import OSMemVirt from './systemes-exploitation/memoire-virtuelle.mdx'
import OSFS from './systemes-exploitation/fs.mdx'
import OSIPC from './systemes-exploitation/ipc.mdx'
import OSRessources from './systemes-exploitation/ressources.mdx'
import OSVirt from './systemes-exploitation/virtualisation.mdx'

// L3 — Sécurité appliquée
import SecIntro from './securite-appliquee/index.mdx'
import SecSlides from './securite-appliquee/slides.mdx'
import SecPrincipes from './securite-appliquee/principes.mdx'
import SecCrypto from './securite-appliquee/crypto.mdx'
import SecAuthWeb from './securite-appliquee/auth-web.mdx'
import SecAES from './securite-appliquee/aes.mdx'
import SecRessources from './securite-appliquee/ressources.mdx'

// L3 — Projet de synthèse
import ProjIntro from './projet-synthese/index.mdx'
import ProjSlides from './projet-synthese/slides.mdx'
import ProjRessources from './projet-synthese/ressources.mdx'

// Nouveaux modules — Unix & Shell
import UnixIntro from './unix-shell/index.mdx'
import UnixSlides from './unix-shell/slides.mdx'
import UnixBases from './unix-shell/bases-shell.mdx'
import UnixFS from './unix-shell/filesystem-permissions.mdx'
import UnixProc from './unix-shell/processus-jobs.mdx'
import UnixScripts from './unix-shell/scripts-bash.mdx'
import UnixSSH from './unix-shell/reseau-ssh.mdx'
import UnixRessources from './unix-shell/ressources.mdx'

// Nouveaux modules — Git & collaboration
import GitIntro from './git-collaboration/index.mdx'
import GitSlides from './git-collaboration/slides.mdx'
import GitCommits from './git-collaboration/commits-bases.mdx'
import GitBranches from './git-collaboration/branches-fusions.mdx'
import GitConflits from './git-collaboration/conflits.mdx'
import GitWorkflow from './git-collaboration/workflow.mdx'
import GitRessources from './git-collaboration/ressources.mdx'

// Nouveaux modules — Web frontend
import WebIntro from './web-frontend/index.mdx'
import WebSlides from './web-frontend/slides.mdx'
import WebHTMLCSS from './web-frontend/html-css.mdx'
import WebJS from './web-frontend/javascript.mdx'
import WebA11y from './web-frontend/accessibilite.mdx'
import WebPerf from './web-frontend/performance-web.mdx'
import WebTooling from './web-frontend/tooling.mdx'
import WebRessources from './web-frontend/ressources.mdx'

// Nouveaux modules — Backend pratique
import BackIntro from './backend-pratique/index.mdx'
import BackSlides from './backend-pratique/slides.mdx'
import BackHTTP from './backend-pratique/http-serveurs.mdx'
import BackREST from './backend-pratique/rest.mdx'
import BackAuth from './backend-pratique/auth.mdx'
import BackPersistence from './backend-pratique/persistence.mdx'
import BackTests from './backend-pratique/tests.mdx'
import BackRessources from './backend-pratique/ressources.mdx'

// L2 — Introduction à R
import RIntro from './introduction-r/index.mdx'
import RSlides from './introduction-r/slides.mdx'
import RPriseEnMain from './introduction-r/prise-en-main.mdx'
import RManipulation from './introduction-r/manipulation-donnees.mdx'
import RVisualisation from './introduction-r/visualisation.mdx'
import RModeles from './introduction-r/modeles-statistiques.mdx'
import REcosysteme from './introduction-r/ecosysteme.mdx'
import RRessources from './introduction-r/ressources.mdx'

// Nouveaux modules — Probabilités & statistiques
import PSIntro from './probabilites-stats/index.mdx'
import PSSlides from './probabilites-stats/slides.mdx'
import PSBases from './probabilites-stats/bases-probabilites.mdx'
import PSVar from './probabilites-stats/variables-aleatoires.mdx'
import PSLois from './probabilites-stats/lois-usuelles.mdx'
import PSEstInf from './probabilites-stats/estimation-inference.mdx'
import PSTests from './probabilites-stats/tests-hypotheses.mdx'
import PSRessources from './probabilites-stats/ressources.mdx'
import PSIC from './probabilites-stats/ic-tests-concrets.mdx'
import PSProp from './probabilites-stats/proportions-ic-tests.mdx'

// Nouveaux modules — Systèmes distribués
import SDIntro from './systemes-distribues/index.mdx'
import SDSlides from './systemes-distribues/slides.mdx'
import SDPannes from './systemes-distribues/modeles-pannes.mdx'
import SDHorloges from './systemes-distribues/horloges-ordonnancement.mdx'
import SDRepl from './systemes-distribues/replication-coherence.mdx'
import SDConsensus from './systemes-distribues/consensus.mdx'
import SDPart from './systemes-distribues/partitionnement-routage.mdx'
import SDObs from './systemes-distribues/observabilite-resilience.mdx'
import SDRessources from './systemes-distribues/ressources.mdx'
import SDRaft from './systemes-distribues/raft.mdx'
import SDGossip from './systemes-distribues/gossip-membership.mdx'
import SDEventSourcing from './systemes-distribues/event-sourcing-cqrs.mdx'

// Nouveaux modules — DevOps & Cloud
import DevIntro from './devops-cloud/index.mdx'
import DevSlides from './devops-cloud/slides.mdx'
import DevCICD from './devops-cloud/ci-cd.mdx'
import DevCont from './devops-cloud/conteneurs-images.mdx'
import DevOrch from './devops-cloud/orchestration.mdx'
import DevIaC from './devops-cloud/infra-code.mdx'
import DevObs from './devops-cloud/observabilite.mdx'
import DevSec from './devops-cloud/securite-devsecops.mdx'
import DevRessources from './devops-cloud/ressources.mdx'
import DevFlags from './devops-cloud/feature-flags.mdx'
import DevSecrets from './devops-cloud/gestion-secrets.mdx'
import DevAuto from './devops-cloud/autoscaling.mdx'
import DevChaos from './devops-cloud/chaos-engineering.mdx'
import DevRollbacks from './devops-cloud/rollbacks-incidents.mdx'

// Nouveaux modules — Data Science & ML
import DSIntro from './data-science-ml/index.mdx'
import DSSlides from './data-science-ml/slides.mdx'
import DSPipeline from './data-science-ml/pipeline-features.mdx'
import DSSup from './data-science-ml/apprentissage-supervise.mdx'
import DSUnsup from './data-science-ml/apprentissage-non-supervise.mdx'
import DSEval from './data-science-ml/evaluation-generalisation.mdx'
import DSRegSel from './data-science-ml/regul-selection.mdx'
import DSEthique from './data-science-ml/ethique-interpretabilite.mdx'
import DSRessources from './data-science-ml/ressources.mdx'
import DSDeep from './data-science-ml/deep-learning.mdx'
import DSProd from './data-science-ml/mise-en-production.mdx'
import DSTP from './data-science-ml/tp-pipeline.mdx'
import DSTime from './data-science-ml/series-temporelles.mdx'
import DSNLP from './data-science-ml/nlp-intro.mdx'

// Extra sections added
import PSSim from './probabilites-stats/simulation-monte-carlo.mdx'
import SDTrans from './systemes-distribues/transactions-sagas.mdx'
import SDIdem from './systemes-distribues/idempotence-exactly-once.mdx'
export const registry: Record<string, ModuleDef> = Object.fromEntries(
  modules.map(m => {
    const base: ModuleDef = { id: m.id, title: m.title as any, level: m.level as any }
    switch (m.id) {
      case 'algorithmique-1':
        base.Intro = Algo1Intro
        base.Sections = [
          { slug: 'complexite-algorithmes', title: 'Complexité des algorithmes', Component: Algo1ComplexiteAlg },
          { slug: 'complexite-problemes', title: 'Complexité des problèmes', Component: Algo1ComplexiteProb },
          { slug: 'tri-structures', title: 'Tris et structures de données', Component: Algo1Tris },
          { slug: 'strategies-fondamentales', title: 'Stratégies fondamentales', Component: Algo1Strategies },
          { slug: 'ressources', title: 'Ressources', Component: Algo1Ressources },
        ]
        base.Slides = Algo1Slides
        break
      case 'structures-donnees':
        base.Intro = StructIntro
        base.Sections = [
          { slug: 'tableaux-listes', title: 'Tableaux et listes', Component: StructTabListes },
          { slug: 'piles-files', title: 'Piles et files', Component: StructPilesFiles },
          { slug: 'tables-hachage', title: 'Tables de hachage', Component: StructHachage },
          { slug: 'arbres-tas', title: 'Arbres et tas', Component: StructArbresTas },
          { slug: 'bst', title: 'Arbres binaires de recherche', Component: StructBST },
          { slug: 'ressources', title: 'Ressources', Component: StructRessources },
        ]
        base.Slides = StructSlides
        break
      case 'poo-java':
        base.Intro = PooJavaIntro
        base.Sections = [
          { slug: 'modelisation-objet', title: 'Modélisation objet', Component: PooJavaModelisation },
          { slug: 'heritage-composition', title: 'Héritage et composition', Component: PooJavaHeritage },
          { slug: 'interfaces-generiques', title: 'Interfaces, génériques, records', Component: PooJavaInterfaces },
          { slug: 'collections-streams', title: 'Collections et Streams', Component: PooJavaCollections },
          { slug: 'qualite-tests', title: 'Gestion des erreurs et tests', Component: PooJavaQualite },
          { slug: 'outillage-ecosysteme', title: 'Outillage et écosystème', Component: PooJavaOutillage },
          { slug: 'ressources', title: 'Ressources', Component: PooJavaRessources },
        ]
        base.Slides = PooJavaSlides
        base.playgrounds = [
          {
            id: 'java-classes',
            kind: 'java',
            title: 'Classes & invariants',
            initialCode: `public final class Compte {
    private final String iban;
    private double solde;

    public Compte(String iban, double soldeInitial) {
        this.iban = iban;
        if (soldeInitial < 0) throw new IllegalArgumentException("Solde négatif");
        this.solde = soldeInitial;
    }

    public void crediter(double montant) {
        if (montant <= 0) throw new IllegalArgumentException();
        solde += montant;
    }

    public void debiter(double montant) {
        if (montant <= 0 || montant > solde) throw new IllegalArgumentException();
        solde -= montant;
    }

    public double solde() {
        return solde;
    }
}

public class Demo {
    public static void main(String[] args) {
        var compte = new Compte("FR76...", 100);
        compte.crediter(50);
        System.out.println("Solde = " + compte.solde());
    }
}`,
          },
          {
            id: 'java-streams',
            kind: 'java',
            title: 'Stream API',
            initialCode: `import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class StreamsDemo {
    public static void main(String[] args) {
        record Ligne(String produit, int quantite) {}
        var lignes = List.of(
                new Ligne("Livre", 2),
                new Ligne("Laptop", 1),
                new Ligne("Livre", 1));
        Map<String, Integer> agg = lignes.stream()
                .collect(Collectors.groupingBy(Ligne::produit, Collectors.summingInt(Ligne::quantite)));
        System.out.println(agg);
    }
}`,
          },
        ]
        break
      case 'programmation-c':
        base.Intro = ProgCIntro
        base.Sections = [
          { slug: 'introduction-langage', title: 'Introduction au C', Component: ProgCIntroLangage },
          { slug: 'types-structures-controle', title: 'Types et structures de contrôle', Component: ProgCTypes },
          { slug: 'codage-memoire', title: 'Codage et mémoire', Component: ProgCCodage },
          { slug: 'gestion-memoire-pointeurs', title: 'Gestion mémoire & pointeurs', Component: ProgCPointeurs },
          { slug: 'unix-avance', title: 'Unix et pointeurs avancés', Component: ProgCUnix },
          { slug: 'modularite-compilation', title: 'Modularité et compilation', Component: ProgCModularite },
          { slug: 'valisp-1-allocateur', title: 'Vaλisp 1 : Allocateur', Component: ProgCValisp1 },
          { slug: 'valisp-2-types-encodage', title: 'Vaλisp 2 : Types & encodage', Component: ProgCValisp2 },
          { slug: 'valisp-3-environnement-gc', title: 'Vaλisp 3 : Environnement & GC', Component: ProgCValisp3 },
          { slug: 'valisp-4-parseur-interpreteur', title: 'Vaλisp 4 : Parseurs & interpréteur', Component: ProgCValisp4 },
          { slug: 'valisp-5-finitions', title: 'Vaλisp 5 : Finitions', Component: ProgCValisp5 },
          { slug: 'ressources', title: 'Ressources', Component: ProgCRessources },
        ]
        base.Slides = ProgCSlides
        base.playgrounds = [
          {
            id: 'c-hello',
            kind: 'c',
            title: 'Hello world',
            initialCode: `#include <stdio.h>\n\nint main(void) {\n    puts("Hello C!");\n    return 0;\n}`,
          },
          {
            id: 'c-pointeurs',
            kind: 'c',
            title: 'Pointeurs et structures',
            initialCode: `#include <stdio.h>\n#include <stdlib.h>\n\ntypedef struct {\n    const char *name;\n    double price;\n} Product;\n\nint main(void) {\n    Product *p = malloc(sizeof *p);\n    if (!p) return 1;\n    p->name = "Livre";\n    p->price = 19.90;\n    printf("%s: %.2f\n", p->name, p->price);\n    free(p);\n    return 0;\n}`,
          },
        ]
        break
      case 'reseaux-web':
        base.Intro = NetIntro
        base.Sections = [
          { slug: 'tcp-ip', title: 'Modèle TCP/IP', Component: NetTCPIP },
          { slug: 'routage', title: 'Routage', Component: NetRouting },
          { slug: 'dns', title: 'DNS', Component: NetDNS },
          { slug: 'http', title: 'HTTP', Component: NetHTTP },
          { slug: 'rest-apis', title: 'REST et APIs', Component: NetREST },
          { slug: 'cors', title: 'CORS (approfondi)', Component: NetCORS },
          { slug: 'ressources', title: 'Ressources', Component: NetRessources },
        ]
        base.Slides = NetSlides
        break
      case 'systemes-exploitation-l2':
        base.Intro = OSL2Intro
        base.Sections = [
          { slug: 'intro-systemes-exploitation', title: "Introduction aux systèmes d'exploitation", Component: OSL2IntroCours },
          { slug: 'processus', title: 'Processus', Component: OSL2Processus },
          { slug: 'synchronisation-processus', title: 'Synchronisation entre processus', Component: OSL2Sync },
          { slug: 'fichiers', title: 'Fichiers', Component: OSL2Fichiers },
          { slug: 'systeme-fichiers-unix', title: 'Système de fichiers sous Unix', Component: OSL2FSUnix },
          { slug: 'tubes-nommes', title: 'Tubes nommés', Component: OSL2Tubes },
          { slug: 'introduction-reseaux', title: 'Introduction aux réseaux informatiques', Component: OSL2Reseaux },
          { slug: 'ipc-sockets', title: 'Sockets et IPC réseau', Component: OSL2Sockets },
          { slug: 'gestion-memoire', title: 'Gestion de la mémoire', Component: OSL2Memoire },
          { slug: 'ordonnancement', title: 'Ordonnancement des processus et des threads', Component: OSL2Ordonnancement },
          { slug: 'ressources', title: 'Ressources complémentaires', Component: OSL2Ressources },
        ]
        base.Slides = OSL2Slides
        break
      case 'paradigmes-patterns':
        base.Intro = ParIntro
        base.Sections = [
          { slug: 'imperatif-objet', title: 'Impératif et objet', Component: ParImperatifObjet },
          { slug: 'fonctionnel', title: 'Fonctionnel', Component: ParFonctionnel },
          { slug: 'patterns', title: 'Patrons de conception', Component: ParPatterns },
          { slug: 'ressources', title: 'Ressources', Component: ParRessources },
        ]
        base.Slides = ParSlides
        break
      case 'automates-regex':
        base.Intro = AutoIntro
        base.Sections = [
          { slug: 'regex', title: 'Expressions régulières', Component: AutoRegex },
          { slug: 'afn-afd', title: 'AFN et AFD', Component: AutoAfnAfd },
          { slug: 'ressources', title: 'Ressources', Component: AutoRessources },
        ]
        base.Slides = AutoSlides
        break
      case 'algo-avances':
        base.Intro = AdvIntro
        base.Sections = [
          { slug: 'dynamique', title: 'Programmation dynamique', Component: AdvDyn },
          { slug: 'greedy', title: 'Algorithmes gloutons', Component: AdvGreedy },
          { slug: 'dijkstra', title: 'Plus courts chemins (Dijkstra)', Component: AdvDijkstra },
          { slug: 'graphes-avances', title: 'Graphes avancés', Component: AdvGraphes },
          { slug: 'quicksort', title: 'Tri rapide', Component: AdvQuickSort },
          { slug: 'graphes-parcours', title: 'Parcours de graphes', Component: AdvGraphesParcours },
          { slug: 'astar', title: 'Algorithme A*', Component: AdvAStar },
          { slug: 'huffman', title: 'Codage de Huffman', Component: AdvHuffman },
          { slug: 'neural-networks', title: 'Réseaux de neurones', Component: AdvNeuralNetworks },
          { slug: 'genetic-algorithms', title: 'Algorithmes génétiques', Component: AdvGeneticAlgorithms },
          { slug: 'ressources', title: 'Ressources', Component: AdvRessources },
        ]
        base.Slides = AdvSlides
        break
      case 'systemes-exploitation':
        base.Intro = OSIntro
        base.Sections = [
          { slug: 'ordonnancement', title: 'Ordonnancement', Component: OSOrd },
          { slug: 'memoire-virtuelle', title: 'Mémoire virtuelle', Component: OSMemVirt },
          { slug: 'fs', title: 'Systèmes de fichiers', Component: OSFS },
          { slug: 'ipc', title: 'IPC & synchronisation', Component: OSIPC },
          { slug: 'virtualisation', title: 'Virtualisation & containers', Component: OSVirt },
          { slug: 'ressources', title: 'Ressources', Component: OSRessources },
        ]
        base.Slides = OSSlides
        break
      case 'securite-appliquee':
        base.Intro = SecIntro
        base.Sections = [
          { slug: 'principes', title: 'Principes et modèle de menace', Component: SecPrincipes },
          { slug: 'crypto', title: 'Cryptographie de base', Component: SecCrypto },
          { slug: 'auth-web', title: 'Authentification & sécurité Web', Component: SecAuthWeb },
          { slug: 'aes', title: 'Chiffrement AES', Component: SecAES },
          { slug: 'ressources', title: 'Ressources', Component: SecRessources },
        ]
        base.Slides = SecSlides
        break
      case 'projet-synthese':
        base.Intro = ProjIntro
        base.Sections = [
          { slug: 'cadrage', title: 'Cadrage & sujet', Component: ProjIntro },
          { slug: 'ressources', title: 'Ressources', Component: ProjRessources },
        ]
        base.Slides = ProjSlides
        break
      case 'algo-pensee-computationnelle':
        base.Intro = PCIntro
        base.Sections = [
          { slug: 'decomposition', title: 'Décomposition de problèmes', Component: PCDec },
          { slug: 'abstraction', title: 'Abstraction', Component: PCAbs },
          { slug: 'algorithmes', title: 'Algorithmes de base', Component: PCAlgo },
          { slug: 'complexite', title: 'Évaluer la complexité', Component: PCComplex },
          { slug: 'animations', title: 'Animations interactives', Component: PCAnimations },
        ]
        base.Slides = PCSlides
        break
      case 'prog-python':
        base.Intro = ProgIntro
        base.Sections = [
          { slug: 'variables', title: 'Variables', Component: ProgSec1 },
          { slug: 'boucles', title: 'Boucles', Component: ProgSec2 },
          { slug: 'fonctions', title: 'Fonctions', Component: ProgSec3 },
          { slug: 'structures', title: 'Structures de données', Component: ProgSec4 },
          { slug: 'fichiers', title: 'I/O Fichiers', Component: ProgSec5 },
          { slug: 'exceptions', title: 'Exceptions', Component: ProgSec6 },
          { slug: 'modules', title: 'Modules & paquets', Component: ProgModules },
          { slug: 'typing', title: 'Typage (annotations)', Component: ProgTyping },
          { slug: 'tests', title: 'Tests unitaires', Component: ProgTests },
          { slug: 'ressources', title: 'Ressources', Component: ProgRessources },
        ]
        base.Slides = ProgSlides
        base.playgrounds = [
          { id: 'hello', kind:'python', title:'Hello', initialCode: "print('Bonjour L1')" },
          { id: 'boucles', kind:'python', title:'Boucles', initialCode: "for i in range(5):\n    print(i)" },
          { id: 'tri-bulle', kind:'python', title:'Tri à bulles', initialCode: "a=[5,3,2,4,1]\nfor i in range(len(a)):\n    for j in range(0,len(a)-i-1):\n        if a[j]>a[j+1]:\n            a[j],a[j+1]=a[j+1],a[j]\nprint(a)" },
          { id: 'recursion', kind:'python', title:'Récursion', initialCode: "def fact(n):\n    return 1 if n<=1 else n*fact(n-1)\nprint(fact(6))" },
          { id: 'fichier', kind:'python', title:'Fichier (virtuel)', initialCode: "with open('demo.txt','w') as f:\n    f.write('demo')\nprint(open('demo.txt').read())" },
          { id: 'listes', kind:'python', title:'List comprehensions', initialCode: "print([x*x for x in range(6)])" }
        ]
        base.miniProject = { title: 'Mini-projet: Lecteur CSV + stats', href: '/examples/projects/prog-python' }
        break
      case 'bases-sql':
        base.Intro = SqlIntro
        base.Sections = [
          { slug: 'modelisation', title: 'Modélisation', Component: SqlSec1 },
          { slug: 'algebre-relationnelle', title: 'Algèbre relationnelle', Component: SqlAlg },
          { slug: 'select', title: 'SELECT', Component: SqlSec2 },
          { slug: 'join', title: 'JOIN', Component: SqlSec3 },
          { slug: 'aggregation', title: 'Agrégations', Component: SqlSec4 },
          { slug: 'normalisation', title: 'Normalisation', Component: SqlNorm },
          { slug: 'plans-execution', title: 'Plans d’exécution (EXPLAIN)', Component: SqlPlans },
          { slug: 'indexes', title: 'Index', Component: SqlSec5 },
          { slug: 'transactions', title: 'Transactions', Component: SqlSec6 },
          { slug: 'ressources', title: 'Ressources', Component: SqlRessources },
        ]
        base.Slides = SqlSlides
        base.playgrounds = [
          { id: 'select', kind:'sql', title:'SELECT de base', initialCode: 'select * from users;' },
          { id: 'where', kind:'sql', title:'Filtres', initialCode: "select * from users where id>1;" },
          { id: 'count', kind:'sql', title:'COUNT', initialCode: "select count(*) from users;" },
          { id: 'join', kind:'sql', title:'JOIN', initialCode: "-- Voir dataset ecommerce via script datasets\nselect 1 as demo;" },
          { id: 'groupby', kind:'sql', title:'GROUP BY', initialCode: "select (id%2) as g, count(*) from users group by g;" },
          { id: 'create', kind:'sql', title:'CREATE TABLE', initialCode: "create table t(a int); insert into t values (1),(2); select * from t;" }
        ]
        base.miniProject = { title: 'Mini-projet: Mini-ETL vers SQLite', href: '/examples/projects/bases-sql' }
        break
      case 'compilation-wasm':
        base.Intro = CompIntro
        base.Sections = [
          { slug: 'lexing', title: 'Lexing', Component: CompSec1 },
          { slug: 'parsing', title: 'Parsing', Component: CompSec2 },
          { slug: 'ast', title: 'AST', Component: CompSec3 },
          { slug: 'codegen', title: 'Génération de code', Component: CompSec4 },
          { slug: 'wasm', title: 'WASM', Component: CompSec5 },
          { slug: 'limitations', title: 'Limitations', Component: CompSec6 },
          { slug: 'ressources', title: 'Ressources', Component: CompRessources },
        ]
        base.Slides = CompSlides
        base.playgrounds = [
          { id: 'wasm-42', kind:'wasm', title:'WASM: f() => 42', base64: WASM_42_BASE64 },
          { id: 'arith-python', kind:'python', title:'Interpréteur arithmétique toy', initialCode: "expr='1+2*3'\n# TODO: parser jouet\nprint(eval(expr))" },
          { id: 'dfa', kind:'python', title:'Simulateur DFA toy', initialCode: "# TODO: dfa simulateur simple\nprint('ok')" },
          { id: 'stack', kind:'python', title:'Pile machine', initialCode: "stack=[1,2,3]; print(stack.pop())" },
          { id: 'tokenize', kind:'python', title:'Tokenize', initialCode: `import re; print(re.findall(r"\\d+|[+*()-]", '2*(3+4)'))` },
          { id: 'emit', kind:'python', title:'Émittteur bytecode toy', initialCode: "print('bytecode demo')" }
        ]
        base.miniProject = { title: 'Mini-projet: Compilateur jouet → WASM', href: '/examples/projects/compilation-wasm' }
        break
      case 'intro-informatique':
        base.Intro = IntroInfo
        base.Sections = [
          { slug: 'societe', title: 'Informatique et société', Component: IntroInfoSociete },
          { slug: 'materiel-logiciel', title: 'Matériel vs logiciel', Component: IntroInfoMatSoft },
          { slug: 'representation', title: "Représentation de l’information", Component: IntroInfoRepr },
          { slug: 'histoire', title: 'Histoire brève', Component: IntroInfoHistoire },
          { slug: 'glossaire', title: 'Glossaire', Component: IntroInfoGlossaire },
          { slug: 'ressources', title: 'Ressources', Component: IntroInfoRessources },
        ]
        base.Slides = IntroInfoSlides
        break
      case 'maths-discretes':
        base.Intro = MDIntro
        base.Sections = [
          { slug: 'logique', title: 'Logique', Component: MDLogique },
          { slug: 'ensembles-relations', title: 'Ensembles & relations', Component: MDEnsRel },
          { slug: 'graphes', title: 'Graphes', Component: MDGraphes },
          { slug: 'modulaire', title: 'Arithmétique modulaire', Component: MDMod },
          { slug: 'ressources', title: 'Ressources et cours complet', Component: MDRessources },
        ]
        base.Slides = MDSlides
        break
      case 'electronique-bases':
        base.Intro = ElecIntro
        base.Sections = [
          { slug: 'grandeurs-modeles', title: 'Grandeurs et modèles', Component: ElecGrandeurs },
          { slug: 'composants-passifs', title: 'Composants passifs', Component: ElecPassifs },
          { slug: 'semi-conducteurs', title: 'Semi-conducteurs et amplification', Component: ElecSemi },
          { slug: 'logique-numerique', title: 'Logique numérique et interfaces', Component: ElecLogique },
          { slug: 'instrumentation', title: 'Instrumentation et bonnes pratiques', Component: ElecInstrumentation },
        ]
        break
      case 'archi-systemes':
        base.Intro = ArchIntro
        base.Sections = [
          { slug: 'von-neumann', title: 'Architecture de Von Neumann', Component: ArchVon },
          { slug: 'memoire-cpu', title: 'Mémoire et processeur', Component: ArchMem },
          { slug: 'os', title: 'Systèmes d’exploitation', Component: ArchOS },
          { slug: 'processus-threads', title: 'Processus et threads', Component: ArchProc },
          { slug: 'ressources', title: 'Ressources et cours complet', Component: ArchRessources },
        ]
        base.Slides = ArchSlides
        break
      case 'web-frontend':
        base.Intro = WebIntro
        base.Sections = [
          { slug: 'html-css', title: 'HTML et CSS', Component: WebHTMLCSS },
          { slug: 'javascript', title: 'JavaScript', Component: WebJS },
          { slug: 'accessibilite', title: 'Accessibilité (A11y)', Component: WebA11y },
          { slug: 'performance-web', title: 'Performance Web', Component: WebPerf },
          { slug: 'tooling', title: 'Outils et workflow', Component: WebTooling },
          { slug: 'ressources', title: 'Ressources', Component: WebRessources },
        ]
        base.Slides = WebSlides
        break
      case 'backend-pratique':
        base.Intro = BackIntro
        base.Sections = [
          { slug: 'http-serveurs', title: 'HTTP et serveurs', Component: BackHTTP },
          { slug: 'rest', title: 'Concevoir une API REST', Component: BackREST },
          { slug: 'auth', title: 'Authentification et sessions', Component: BackAuth },
          { slug: 'persistence', title: 'Persistance des données', Component: BackPersistence },
          { slug: 'tests', title: 'Tests et observabilité', Component: BackTests },
          { slug: 'ressources', title: 'Ressources', Component: BackRessources },
        ]
        base.Slides = BackSlides
        break
      case 'unix-shell':
        base.Intro = UnixIntro
        base.Sections = [
          { slug: 'bases-shell', title: 'Bases du shell', Component: UnixBases },
          { slug: 'filesystem-permissions', title: 'Système de fichiers & permissions', Component: UnixFS },
          { slug: 'processus-jobs', title: 'Processus et jobs', Component: UnixProc },
          { slug: 'scripts-bash', title: 'Scripts Bash fiables', Component: UnixScripts },
          { slug: 'reseau-ssh', title: 'Réseau et SSH', Component: UnixSSH },
          { slug: 'ressources', title: 'Ressources', Component: UnixRessources },
        ]
        base.Slides = UnixSlides
        break
      case 'git-collaboration':
        base.Intro = GitIntro
        base.Sections = [
          { slug: 'commits-bases', title: 'Commits en pratique', Component: GitCommits },
          { slug: 'branches-fusions', title: 'Branches et fusions', Component: GitBranches },
          { slug: 'conflits', title: 'Résolution de conflits', Component: GitConflits },
          { slug: 'workflow', title: 'Workflow d’équipe et revues', Component: GitWorkflow },
          { slug: 'ressources', title: 'Ressources', Component: GitRessources },
        ]
        base.Slides = GitSlides
        break
      case 'probabilites-stats':
        base.Intro = PSIntro
        base.Sections = [
          { slug: 'bases-probabilites', title: 'Bases des probabilités', Component: PSBases },
          { slug: 'variables-aleatoires', title: 'Variables aléatoires', Component: PSVar },
          { slug: 'lois-usuelles', title: 'Lois usuelles', Component: PSLois },
          { slug: 'simulation-monte-carlo', title: 'Simulation Monte Carlo', Component: PSSim },
          { slug: 'proportions-ic-tests', title: 'Proportions: IC et tests', Component: PSProp },
          { slug: 'estimation-inference', title: 'Estimation et inférence', Component: PSEstInf },
          { slug: 'tests-hypotheses', title: 'Tests d’hypothèses', Component: PSTests },
          { slug: 'ic-tests-concrets', title: 'IC et tests — exemples concrets', Component: PSIC },
          { slug: 'ressources', title: 'Ressources', Component: PSRessources },
        ]
        base.Slides = PSSlides
        base.playgrounds = [
          { id: 'de-10-lancers', kind: 'python', title: 'Dé — 10 lancers, au moins un six', initialCode: "import random\nN=10000\nsuccess=0\nfor _ in range(N):\n    if any(random.randint(1,6)==6 for _ in range(10)):\n        success+=1\nprint('Estimation:', success/N)\nprint('Théorique:', 1-(5/6)**10)" },
          { id: 'loi-grands-nombres', kind: 'python', title: 'Loi des grands nombres (moyenne U[0,1])', initialCode: "import random\nimport math\nfor n in [10,100,1000,10000]:\n    s=0.0\n    for _ in range(n):\n        s+=random.random()\n    m=s/n\n    print(n, 'moyenne=', round(m,4), 'écart=', round(abs(m-0.5),4))" },
          { id: 'monty-hall', kind: 'python', title: 'Paradoxe de Monty Hall', initialCode: "import random\nN=10000\nstay=0\nswitch=0\nfor _ in range(N):\n    car=random.randint(0,2)\n    choice=random.randint(0,2)\n    # Monty ouvre une chèvre qui n'est ni la voiture ni le choix initial\n    opens=[d for d in range(3) if d!=car and d!=choice][0]\n    # Rester\n    if choice==car: stay+=1\n    # Changer vers la seule autre porte fermée\n    new=[d for d in range(3) if d!=choice and d!=opens][0]\n    if new==car: switch+=1\nprint('Rester:', stay/N)\nprint('Changer:', switch/N)" },
        ]
        break
      case 'introduction-r':
        base.Intro = RIntro
        base.Sections = [
          { slug: 'prise-en-main', title: 'Prise en main', Component: RPriseEnMain },
          { slug: 'manipulation-donnees', title: 'Manipulation de données', Component: RManipulation },
          { slug: 'visualisation', title: 'Visualisation', Component: RVisualisation },
          { slug: 'modeles-statistiques', title: 'Modèles statistiques', Component: RModeles },
          { slug: 'ecosysteme', title: 'Écosystème et bonnes pratiques', Component: REcosysteme },
          { slug: 'ressources', title: 'Ressources', Component: RRessources },
        ]
        base.Slides = RSlides
        break
      case 'systemes-distribues':
        base.Intro = SDIntro
        base.Sections = [
          { slug: 'modeles-pannes', title: 'Modèles de synchronie et pannes', Component: SDPannes },
          { slug: 'horloges-ordonnancement', title: 'Horloges logiques et ordre', Component: SDHorloges },
          { slug: 'replication-coherence', title: 'Réplication et cohérence', Component: SDRepl },
          { slug: 'consensus', title: 'Consensus', Component: SDConsensus },
          { slug: 'raft', title: 'Raft en pratique', Component: SDRaft },
          { slug: 'gossip-membership', title: 'Gossip et appartenance', Component: SDGossip },
          { slug: 'event-sourcing-cqrs', title: 'Event sourcing et CQRS', Component: SDEventSourcing },
          { slug: 'transactions-sagas', title: 'Transactions distribuées et Sagas', Component: SDTrans },
          { slug: 'idempotence-exactly-once', title: 'Idempotence et exactly once', Component: SDIdem },
          { slug: 'partitionnement-routage', title: 'Partitionnement et routage', Component: SDPart },
          { slug: 'observabilite-resilience', title: 'Observabilité et résilience', Component: SDObs },
          { slug: 'ressources', title: 'Ressources', Component: SDRessources },
        ]
        base.Slides = SDSlides
        base.playgrounds = [
          { id: 'horloges-lamport', kind: 'python', title: 'Horloges de Lamport (simulation)', initialCode: "# Trois processus échangent des messages; horloges de Lamport\nprocs=[0,0,0]\nlog=[]\n# événements: (p, type, q) avec type 'send' ou 'recv' (q ignoré pour calcul)\nevents=[(0,'send',1),(1,'recv',0),(1,'send',2),(2,'recv',1),(2,'send',0),(0,'recv',2)]\nfor (p,t,_) in events:\n    procs[p]+=1\n    ts=procs[p]\n    log.append((p,t,ts))\n    if t=='recv':\n        # réception impose procs[p] >= ts_message; on simule en +1\n        procs[p]=max(procs[p], ts)+1\n        log[-1]=(p,t,procs[p])\nprint('Horloges finales:', procs)\nfor e in log: print(e)" },
        ]
        break
      case 'devops-cloud':
        base.Intro = DevIntro
        base.Sections = [
          { slug: 'ci-cd', title: 'CI/CD', Component: DevCICD },
          { slug: 'conteneurs-images', title: 'Conteneurs et images', Component: DevCont },
          { slug: 'orchestration', title: 'Orchestration', Component: DevOrch },
          { slug: 'infra-code', title: 'Infrastructure as Code', Component: DevIaC },
          { slug: 'feature-flags', title: 'Feature flags et livraisons progressives', Component: DevFlags },
          { slug: 'gestion-secrets', title: 'Gestion des secrets', Component: DevSecrets },
          { slug: 'autoscaling', title: 'Autoscaling', Component: DevAuto },
          { slug: 'chaos-engineering', title: 'Chaos engineering', Component: DevChaos },
          { slug: 'rollbacks-incidents', title: 'Rollbacks et incidents', Component: DevRollbacks },
          { slug: 'observabilite', title: 'Observabilité', Component: DevObs },
          { slug: 'securite-devsecops', title: 'Sécurité intégrée (DevSecOps)', Component: DevSec },
          { slug: 'ressources', title: 'Ressources', Component: DevRessources },
        ]
        base.Slides = DevSlides
        break
      case 'data-science-ml':
        base.Intro = DSIntro
        base.Sections = [
          { slug: 'pipeline-features', title: 'Pipeline et features', Component: DSPipeline },
          { slug: 'apprentissage-supervise', title: 'Apprentissage supervisé', Component: DSSup },
          { slug: 'apprentissage-non-supervise', title: 'Apprentissage non supervisé', Component: DSUnsup },
          { slug: 'deep-learning', title: 'Apprentissage profond', Component: DSDeep },
          { slug: 'series-temporelles', title: 'Séries temporelles', Component: DSTime },
          { slug: 'nlp-intro', title: 'Traitement du langage — intro', Component: DSNLP },
          { slug: 'evaluation-generalisation', title: 'Évaluation et généralisation', Component: DSEval },
          { slug: 'regul-selection', title: 'Régularisation et sélection', Component: DSRegSel },
          { slug: 'ethique-interpretabilite', title: 'Éthique et interprétabilité', Component: DSEthique },
          { slug: 'mise-en-production', title: 'Mise en production des modèles', Component: DSProd },
          { slug: 'tp-pipeline', title: 'TP — Pipeline ML reproductible', Component: DSTP },
          { slug: 'ressources', title: 'Ressources', Component: DSRessources },
        ]
        base.Slides = DSSlides
        base.playgrounds = [
          { id: 'regression-lineaire', kind: 'python', title: 'Régression linéaire simple (synthétique)', initialCode: "import random\nrandom.seed(0)\n# données synthétiques y=3x+1+bruit\nX=[random.uniform(-2,2) for _ in range(200)]\nY=[3*x+1+random.gauss(0,0.5) for x in X]\n# split train/test\nidx=list(range(len(X)))\nrandom.shuffle(idx)\ncut=int(0.7*len(X))\ntrain=idx[:cut]; test=idx[cut:]\nmx=sum(X[i] for i in train)/len(train)\nmy=sum(Y[i] for i in train)/len(train)\nvarx=sum((X[i]-mx)**2 for i in train)\ncov=sum((X[i]-mx)*(Y[i]-my) for i in train)\nb1=cov/varx\nb0=my-b1*mx\n# MSE test\nmse=sum((b0+b1*X[i]-Y[i])**2 for i in test)/len(test)\nprint('b0=',round(b0,3),' b1=',round(b1,3),' MSE_test=',round(mse,3))" },
          { id: 'baseline-clf', kind: 'python', title: 'Baseline classification (seuil)', initialCode: "import random\n# Deux classes séparables grossièrement par un seuil\nX=[random.uniform(0,1) for _ in range(200)]\ny=[1 if x>0.6 else 0 for x in X]\n# bruit sur étiquettes\nfor i in range(20):\n    y[i]=1-y[i]\n# split et évaluation\nidx=list(range(len(X)))\nrandom.shuffle(idx)\ncut=int(0.7*len(X))\ntrain=idx[:cut]; test=idx[cut:]\n# chercher meilleur seuil sur train\nbest_t=0.5; best_acc=0\nfor t in [i/100 for i in range(1,99)]:\n    ok=sum((1 if X[i]>t else 0)==y[i] for i in train)\n    acc=ok/len(train)\n    if acc>best_acc: best_acc, best_t=acc,t\n# évaluer sur test\nok=sum((1 if X[i]>best_t else 0)==y[i] for i in test)\nprint('seuil=',best_t,' acc_test=',ok/len(test))" },
        ]
        break
      default: {
        const ModuleStubIntro = function ModuleStubIntro() {
          return <Stub title={m.title} />
        }
        const ModuleStubSection1 = function ModuleStubSection1() {
          return <p>Section 1 (stub)</p>
        }
        const ModuleStubSection2 = function ModuleStubSection2() {
          return <p>Section 2 (stub)</p>
        }
        const ModuleStubSection3 = function ModuleStubSection3() {
          return <p>Section 3 (stub)</p>
        }
        const ModuleStubSection4 = function ModuleStubSection4() {
          return <p>Section 4 (stub)</p>
        }
        base.Intro = ModuleStubIntro
        base.Sections = [
          { slug: 'section-1', title: 'Section 1', Component: ModuleStubSection1 },
          { slug: 'section-2', title: 'Section 2', Component: ModuleStubSection2 },
          { slug: 'section-3', title: 'Section 3', Component: ModuleStubSection3 },
          { slug: 'section-4', title: 'Section 4', Component: ModuleStubSection4 },

        ]
        base.playgrounds = [
          { id: 'intro-python', kind: 'python', title: 'Hello Python', initialCode: "print('Bonjour depuis '+ '" + m.id + "')" as any },
          { id: 'controle', kind: 'python', title: 'Contrôle', initialCode: "for i in range(3):\n    print('i=', i)" },
          { id: 'datastruct', kind: 'python', title: 'Structures', initialCode: "d={'a':1,'b':2}; print(list(d.items()))" },
        ]
        break
      }
    }
    return [m.id, base]
  })
)

export function listModules() { return modules as {id:string,title:string,level:'L1'|'L2'|'L3'}[] }
